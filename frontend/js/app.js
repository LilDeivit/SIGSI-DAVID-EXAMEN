const $ = (selector) => document.querySelector(selector);
const formVuelo = $('#formVuelo');
const formFiltros = $('#formFiltros');
const POR_PAGINA = 8;

let pagina = 1;
let idEditando = null;
let filtros = {};

// Evita que un texto guardado en la base se ejecute como HTML
const escapar = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fecha = (v) => v.slice(0, 16);

function avisar(texto, tipo = 'exito') {
  const caja = $('#mensaje');
  caja.textContent = texto;
  caja.className = `mensaje ${tipo}`;
  clearTimeout(avisar.reloj);
  avisar.reloj = setTimeout(() => caja.classList.add('oculto'), 4000);
}

/* ---------- Listado ---------- */
async function cargarVuelos() {
  $('#cargando').classList.remove('oculto');
  try {
    const r = await api.listar({ ...filtros, page: pagina, limit: POR_PAGINA });
    // Si se borró el último de una página, se retrocede
    if (pagina > r.totalPaginas) { pagina = r.totalPaginas; return cargarVuelos(); }

    $('#filas').innerHTML = r.data.map((v) => `
      <tr>
        <td><b>${escapar(v.numero_vuelo)}</b></td>
        <td>${escapar(v.aerolinea)}</td>
        <td>${escapar(v.origen)} → ${escapar(v.destino)}</td>
        <td>${fecha(v.fecha_salida)}</td>
        <td>${fecha(v.fecha_llegada)}</td>
        <td><span class="estado ${v.estado}">${v.estado.replace('_', ' ')}</span></td>
        <td>${v.capacidad}</td>
        <td>$${v.precio_base.toFixed(2)}</td>
        <td>
          <button type="button" data-accion="editar" data-id="${v.id}">Editar</button>
          <button type="button" data-accion="eliminar" data-id="${v.id}" data-numero="${escapar(v.numero_vuelo)}" class="peligro">Eliminar</button>
        </td>
      </tr>`).join('') || '<tr><td colspan="9">No hay vuelos que coincidan.</td></tr>';

    $('#infoPagina').textContent = `Página ${r.page} de ${r.totalPaginas} (${r.total} vuelos)`;
    $('#btnAnterior').disabled = r.page <= 1;
    $('#btnSiguiente').disabled = r.page >= r.totalPaginas;
  } catch (e) {
    avisar(e.message, 'error');
  } finally {
    $('#cargando').classList.add('oculto');
  }
}

async function cargarEstadisticas() {
  try {
    const { data } = await api.estadisticas();
    const lista = (filas) => `<ul>${filas.map(([n, c]) => `<li>${escapar(n)}: <b>${c}</b></li>`).join('')}</ul>`;
    const tarjeta = (titulo, contenido) => `<div class="tarjeta">${titulo}${contenido}</div>`;

    $('#estadisticas').innerHTML =
      tarjeta('Total de vuelos', `<strong>${data.total_vuelos}</strong>`) +
      tarjeta('Capacidad total', `<strong>${data.capacidad_total}</strong>`) +
      tarjeta('Precio promedio', `<strong>$${Number(data.precio_promedio).toFixed(2)}</strong>`) +
      tarjeta('Por estado', lista(Object.entries(data.por_estado).map(([e, c]) => [e.replace('_', ' '), c]))) +
      tarjeta('Por aerolínea', lista(data.por_aerolinea.map((a) => [a.aerolinea, a.cantidad]))) +
      tarjeta('Rutas frecuentes', lista(data.rutas_frecuentes.map((x) => [`${x.origen} → ${x.destino}`, x.cantidad])));
  } catch (e) {
    $('#estadisticas').textContent = 'No se pudieron cargar las estadísticas.';
  }
}

const refrescar = () => Promise.all([cargarVuelos(), cargarEstadisticas()]);

/* ---------- Formulario ---------- */
function validar(v) {
  const e = {};
  if (!/^[A-Z]{2}\d{4}$/.test(v.numero_vuelo)) e.numero_vuelo = 'Formato AA1234';
  if (!v.aerolinea) e.aerolinea = 'Obligatoria';
  if (!/^[A-Z]{3}$/.test(v.origen)) e.origen = '3 letras';
  if (!/^[A-Z]{3}$/.test(v.destino)) e.destino = '3 letras';
  else if (v.destino === v.origen) e.destino = 'Distinto del origen';
  if (!v.fecha_salida) e.fecha_salida = 'Obligatoria';
  if (!v.fecha_llegada) e.fecha_llegada = 'Obligatoria';
  else if (v.fecha_llegada <= v.fecha_salida) e.fecha_llegada = 'Posterior a la salida';
  if (!/^\d+$/.test(v.capacidad) || Number(v.capacidad) < 1 || Number(v.capacidad) > 1000) e.capacidad = 'Entero entre 1 y 1000';
  if (v.precio_base === '' || Number(v.precio_base) < 0) e.precio_base = 'Mayor o igual a 0';
  return e;
}

function mostrarErrores(errores = {}) {
  for (const campo of formVuelo.querySelectorAll('input, select')) {
    const texto = errores[campo.name] || '';
    campo.classList.toggle('invalido', Boolean(texto));
    campo.parentElement.querySelector('small').textContent = texto;
  }
}

function leerFormulario() {
  const v = Object.fromEntries(new FormData(formVuelo));
  for (const clave in v) v[clave] = v[clave].trim();
  for (const clave of ['numero_vuelo', 'origen', 'destino']) v[clave] = v[clave].toUpperCase();
  return v;
}

function cancelarEdicion() {
  idEditando = null;
  formVuelo.reset();
  mostrarErrores();
  $('#tituloForm').textContent = 'Nuevo vuelo';
  $('#btnGuardar').textContent = 'Guardar';
  $('#btnCancelar').classList.add('oculto');
}

async function editar(id) {
  try {
    const { data } = await api.obtener(id);
    cancelarEdicion();
    for (const campo of formVuelo.querySelectorAll('input, select')) {
      // datetime-local necesita AAAA-MM-DDTHH:MM
      campo.value = campo.type === 'datetime-local' ? fecha(data[campo.name]).replace(' ', 'T') : data[campo.name];
    }
    idEditando = id;
    $('#tituloForm').textContent = `Editando ${data.numero_vuelo}`;
    $('#btnGuardar').textContent = 'Actualizar';
    $('#btnCancelar').classList.remove('oculto');
    formVuelo.scrollIntoView({ behavior: 'smooth' });
  } catch (e) {
    avisar(e.message, 'error');
  }
}

formVuelo.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const vuelo = leerFormulario();
  const errores = validar(vuelo);
  mostrarErrores(errores);
  if (Object.keys(errores).length) return avisar('Revisa los campos marcados', 'error');

  $('#btnGuardar').disabled = true;
  try {
    const r = idEditando ? await api.actualizar(idEditando, vuelo) : await api.crear(vuelo);
    cancelarEdicion();
    avisar(r.mensaje);
    await refrescar();
  } catch (e) {
    mostrarErrores(e.errores);
    avisar(e.message, 'error');
  } finally {
    $('#btnGuardar').disabled = false;
  }
});

$('#btnCancelar').addEventListener('click', cancelarEdicion);

$('#filas').addEventListener('click', async (evento) => {
  const { accion, id, numero } = evento.target.dataset;
  if (accion === 'editar') return editar(id);
  if (accion !== 'eliminar' || !confirm(`¿Eliminar el vuelo ${numero}?`)) return;
  try {
    const r = await api.eliminar(id);
    if (idEditando === id) cancelarEdicion();
    avisar(r.mensaje);
    await refrescar();
  } catch (e) {
    avisar(e.message, 'error');
  }
});

/* ---------- Filtros y paginación ---------- */
formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  filtros = Object.fromEntries([...new FormData(formFiltros)].filter(([, valor]) => valor.trim() !== ''));
  pagina = 1;
  cargarVuelos();
});
formFiltros.addEventListener('reset', () => { filtros = {}; pagina = 1; cargarVuelos(); });
$('#btnAnterior').addEventListener('click', () => { pagina--; cargarVuelos(); });
$('#btnSiguiente').addEventListener('click', () => { pagina++; cargarVuelos(); });

refrescar();

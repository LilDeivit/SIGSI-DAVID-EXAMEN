const ESTADOS = ['programado', 'en_vuelo', 'aterrizado', 'cancelado'];

// Acepta "2026-12-25T14:30" o "2026-12-25 14:30:00" y devuelve el formato de MySQL (o null)
function normalizarFecha(valor) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(valor ?? ''));
  if (!m) return null;
  const [, a, mes, d, h, min, s = '00'] = m;
  const f = new Date(Date.UTC(a, mes - 1, d, h, min, s));
  const texto = `${a}-${mes}-${d} ${h}:${min}:${s}`;
  // Si la fecha no existe (30 de febrero) JavaScript la "corre": por eso se compara
  return !isNaN(f) && f.toISOString().slice(0, 19).replace('T', ' ') === texto ? texto : null;
}

const texto = (v) => (typeof v === 'string' ? v.trim() : '');
const esNumero = (v) => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v));

function validarVuelo(body) {
  const errores = {};
  const vuelo = {
    numero_vuelo: texto(body.numero_vuelo).toUpperCase(),
    aerolinea: texto(body.aerolinea),
    origen: texto(body.origen).toUpperCase(),
    destino: texto(body.destino).toUpperCase(),
    fecha_salida: normalizarFecha(body.fecha_salida),
    fecha_llegada: normalizarFecha(body.fecha_llegada),
    estado: body.estado === undefined ? 'programado' : body.estado,
    capacidad: Number(body.capacidad),
    precio_base: Number(body.precio_base)
  };

  if (!/^[A-Z]{2}\d{4}$/.test(vuelo.numero_vuelo)) errores.numero_vuelo = 'Obligatorio, formato AA1234';
  if (!vuelo.aerolinea || vuelo.aerolinea.length > 60) errores.aerolinea = 'Obligatoria, máximo 60 caracteres';
  if (!/^[A-Z]{3}$/.test(vuelo.origen)) errores.origen = 'Código IATA de 3 letras';
  if (!/^[A-Z]{3}$/.test(vuelo.destino)) errores.destino = 'Código IATA de 3 letras';
  else if (vuelo.destino === vuelo.origen) errores.destino = 'Debe ser distinto del origen';
  if (!vuelo.fecha_salida) errores.fecha_salida = 'Fecha y hora obligatoria (AAAA-MM-DD HH:MM)';
  if (!vuelo.fecha_llegada) errores.fecha_llegada = 'Fecha y hora obligatoria (AAAA-MM-DD HH:MM)';
  else if (vuelo.fecha_salida && vuelo.fecha_llegada <= vuelo.fecha_salida) errores.fecha_llegada = 'Debe ser posterior a la salida';
  if (!ESTADOS.includes(vuelo.estado)) errores.estado = `Valores permitidos: ${ESTADOS.join(', ')}`;
  if (!esNumero(body.capacidad) || !Number.isInteger(vuelo.capacidad) || vuelo.capacidad <= 0 || vuelo.capacidad > 1000)
    errores.capacidad = 'Entero entre 1 y 1000';
  if (!esNumero(body.precio_base) || vuelo.precio_base < 0 || vuelo.precio_base > 99999999.99)
    errores.precio_base = 'Número mayor o igual a 0';

  return { vuelo, errores };
}

module.exports = { ESTADOS, validarVuelo, normalizarFecha };

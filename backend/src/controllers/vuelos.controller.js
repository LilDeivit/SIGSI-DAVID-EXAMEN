const pool = require('../config/db');
const { ErrorApi } = require('../middlewares/errores');
const { ESTADOS, validarVuelo, normalizarFecha } = require('../validators/vuelo.validator');

const CAMPOS = ['numero_vuelo', 'aerolinea', 'origen', 'destino', 'fecha_salida', 'fecha_llegada', 'estado', 'capacidad', 'precio_base'];

async function buscarPorId(id) {
  if (!/^\d+$/.test(id)) throw new ErrorApi(400, 'El id debe ser un número entero');
  const [filas] = await pool.execute('SELECT * FROM vuelos WHERE id = ?', [id]);
  if (!filas.length) throw new ErrorApi(404, `No existe el vuelo con id ${id}`);
  return filas[0];
}

function validar(body) {
  const { vuelo, errores } = validarVuelo(body || {});
  if (Object.keys(errores).length) throw new ErrorApi(400, 'Datos no válidos', errores);
  return vuelo;
}

// GET /api/vuelos?origen=&destino=&estado=&desde=&hasta=&page=&limit=
async function listar(req, res) {
  const { origen, destino, estado, desde, hasta } = req.query;
  const condiciones = [];
  const valores = [];

  if (origen) { condiciones.push('origen = ?'); valores.push(String(origen).toUpperCase()); }
  if (destino) { condiciones.push('destino = ?'); valores.push(String(destino).toUpperCase()); }
  if (estado) {
    if (!ESTADOS.includes(estado)) throw new ErrorApi(400, `Estado no válido. Use: ${ESTADOS.join(', ')}`);
    condiciones.push('estado = ?'); valores.push(estado);
  }
  for (const [nombre, valor, sql, hora] of [['desde', desde, 'fecha_salida >= ?', '00:00:00'], ['hasta', hasta, 'fecha_salida <= ?', '23:59:59']]) {
    if (!valor) continue;
    const fecha = normalizarFecha(`${valor} ${hora}`);
    if (!fecha) throw new ErrorApi(400, `El filtro "${nombre}" debe tener formato AAAA-MM-DD`);
    condiciones.push(sql); valores.push(fecha);
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM vuelos ${where}`, valores);
  const [data] = await pool.query(
    `SELECT * FROM vuelos ${where} ORDER BY fecha_salida, id LIMIT ? OFFSET ?`,
    [...valores, limit, (page - 1) * limit]
  );

  res.json({ ok: true, data, total, page, limit, totalPaginas: Math.max(Math.ceil(total / limit), 1) });
}

async function obtener(req, res) {
  res.json({ ok: true, data: await buscarPorId(req.params.id) });
}

async function crear(req, res) {
  const vuelo = validar(req.body);
  const [r] = await pool.execute(
    `INSERT INTO vuelos (${CAMPOS.join(', ')}) VALUES (${CAMPOS.map(() => '?').join(', ')})`,
    CAMPOS.map((c) => vuelo[c])
  );
  res.status(201).location(`/api/vuelos/${r.insertId}`)
    .json({ ok: true, mensaje: 'Vuelo registrado', data: await buscarPorId(String(r.insertId)) });
}

async function guardar(id, vuelo, res) {
  await pool.execute(
    `UPDATE vuelos SET ${CAMPOS.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
    [...CAMPOS.map((c) => vuelo[c]), id]
  );
  res.json({ ok: true, mensaje: 'Vuelo actualizado', data: await buscarPorId(id) });
}

// PUT reemplaza el vuelo completo
async function actualizar(req, res) {
  const actual = await buscarPorId(req.params.id);
  const body = req.body || {};
  await guardar(req.params.id, validar({ ...body, estado: body.estado ?? actual.estado }), res);
}

// PATCH cambia solo los campos enviados
async function modificar(req, res) {
  const actual = await buscarPorId(req.params.id);
  await guardar(req.params.id, validar({ ...actual, ...req.body }), res);
}

async function eliminar(req, res) {
  const vuelo = await buscarPorId(req.params.id);
  await pool.execute('DELETE FROM vuelos WHERE id = ?', [vuelo.id]);
  res.json({ ok: true, mensaje: `Vuelo ${vuelo.numero_vuelo} eliminado` });
}

module.exports = { listar, obtener, crear, actualizar, modificar, eliminar };

// Dirección de la API: mismo equipo (o IP) desde el que se abre la página, puerto 3000
const API_URL = `http://${location.hostname || 'localhost'}:3000/api`;

async function peticion(ruta, metodo = 'GET', datos) {
  let res;
  try {
    res = await fetch(API_URL + ruta, {
      method: metodo,
      headers: datos ? { 'Content-Type': 'application/json' } : {},
      body: datos ? JSON.stringify(datos) : undefined
    });
  } catch {
    throw new Error('No se pudo conectar con la API');
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    // fetch no lanza error con 400 o 500: hay que revisarlo a mano
    const error = new Error(json.mensaje || `Error HTTP ${res.status}`);
    error.errores = json.errores;
    throw error;
  }
  return json;
}

const api = {
  listar: (filtros) => peticion(`/vuelos?${new URLSearchParams(filtros)}`),
  obtener: (id) => peticion(`/vuelos/${id}`),
  crear: (vuelo) => peticion('/vuelos', 'POST', vuelo),
  actualizar: (id, vuelo) => peticion(`/vuelos/${id}`, 'PUT', vuelo),
  eliminar: (id) => peticion(`/vuelos/${id}`, 'DELETE'),
  estadisticas: () => peticion('/estadisticas')
};

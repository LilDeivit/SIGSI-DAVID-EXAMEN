# SIGSI-DAVID-EXAMEN

## API de Registro de Vuelos

Aplicación de tres capas: FrontEnd (HTML, CSS, JS), BackEnd (Node.js + Express) y MySQL.

## Estructura

```text
├── backend/            # API REST (Node.js + Express)
├── frontend/           # Página web (HTML, CSS, JS)
├── database/           # schema.sql con datos de prueba
├── documentacion/      # Decisiones de diseño, explicación del backend y capturas
├── docker-compose.yml  # Levanta las tres capas desde el código
├── docker-compose.hub.yml  # Levanta las imágenes de Docker Hub
└── postman/            # Colección de Postman y api.http
```

## Cómo usarlo sin el código (Docker Hub)

Solo se necesita Docker Desktop abierto y el archivo `docker-compose.hub.yml`.

1. Crear una carpeta vacía y abrir PowerShell dentro.
2. Descargar el compose:

```powershell
curl.exe -O https://raw.githubusercontent.com/LilDeivit/SIGSI-DAVID-EXAMEN/main/docker-compose.hub.yml
```

3. Crear en la misma carpeta un archivo `.env` con estas tres líneas (las claves las elige cada persona):

```
DB_USER=vuelos_app
DB_PASSWORD=cambia_esta_clave
DB_ROOT_PASSWORD=cambia_esta_otra_clave
```

4. Levantar el sistema (la primera vez tarda un par de minutos):

```powershell
docker compose -f docker-compose.hub.yml up -d
```

5. Abrir http://localhost:8090. La API queda en http://localhost:3000/api/vuelos.

Para apagarlo: `docker compose -f docker-compose.hub.yml down`

Si los puertos 3000, 3308 u 8090 están ocupados, apagar antes lo que los use.

Imágenes: [vuelos-db](https://hub.docker.com/r/deivit67/vuelos-db), [vuelos-backend](https://hub.docker.com/r/deivit67/vuelos-backend), [vuelos-frontend](https://hub.docker.com/r/deivit67/vuelos-frontend).

## Cómo usar la aplicación

- **Registrar:** llenar el formulario y pulsar Guardar.
- **Editar:** botón Editar de la fila, cambiar y pulsar Actualizar.
- **Eliminar:** botón Eliminar y confirmar.
- **Buscar:** filtrar por origen, destino, estado o fechas; Limpiar quita los filtros.

## Ejecutar con Docker desde el código

Requisito: Docker Desktop abierto.

1. Copiar `.env.example` como `.env` y poner las claves (en PowerShell: `copy .env.example .env`). Si `.env` ya existe, no hace falta.
2. En esta carpeta: `docker compose up -d --build`

| Servicio | Dirección |
|---|---|
| Aplicación web | http://localhost:8090 |
| API | http://localhost:3000/api/vuelos |
| MySQL | localhost:3308 |

- Ver estado: `docker compose ps`
- Ver errores: `docker compose logs backend`
- Apagar: `docker compose down`
- Volver a los datos de prueba (borra lo guardado): `docker compose down -v` y luego `docker compose up -d`

## Ver la base en MySQL Workbench

Con los contenedores encendidos, crear una conexión con Hostname `127.0.0.1`, Port `3308`, Username igual a `DB_USER` y la clave `DB_PASSWORD` del archivo `.env`. Luego:

```sql
SELECT * FROM vuelos_db.vuelos ORDER BY fecha_salida;
```

## Ejecutar sin Docker

1. Ejecutar `database/schema.sql` en MySQL (por ejemplo desde Workbench). Borra y vuelve a crear la tabla `vuelos`.
2. En `backend/`: copiar `.env.example` como `.env`, poner tu clave, y luego `npm install` y `npm start`.
3. Abrir `frontend/index.html` en el navegador.

## Variables de entorno

| Archivo | Variable | Uso |
|---|---|---|
| `.env` (Docker) | `DB_USER`, `DB_PASSWORD` | Usuario de la aplicación |
| `.env` (Docker) | `DB_ROOT_PASSWORD` | Administrador de MySQL |
| `backend/.env` | `PORT` | Puerto de la API (3000) |
| `backend/.env` | `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a MySQL |
| `backend/.env` | `DB_ALLOW_PUBLIC_KEY` | `true` para MySQL 8 sin SSL en red local |

## Endpoints

| Método | Ruta | Qué hace | Éxito | Errores |
|---|---|---|---|---|
| GET | `/api/vuelos` | Lista ordenada por salida, con filtros y páginas | 200 | 400 |
| GET | `/api/vuelos/:id` | Un vuelo | 200 | 400, 404 |
| POST | `/api/vuelos` | Registra | 201 | 400, 409 |
| PUT | `/api/vuelos/:id` | Reemplaza todo el vuelo | 200 | 400, 404, 409 |
| PATCH | `/api/vuelos/:id` | Cambia solo lo enviado | 200 | 400, 404, 409 |
| DELETE | `/api/vuelos/:id` | Elimina | 200 | 404 |

Filtros de la lista: `origen`, `destino`, `estado`, `desde`, `hasta` (AAAA-MM-DD, sobre la fecha de salida), `page`, `limit`.

### Ejemplos

```
GET /api/vuelos?origen=UIO&estado=programado&desde=2026-12-20&hasta=2026-12-31&page=1&limit=10
GET /api/vuelos/1
DELETE /api/vuelos/1
PATCH /api/vuelos/6      {"estado": "cancelado"}
```

```
POST /api/vuelos   (PUT /api/vuelos/:id lleva el mismo cuerpo)
{
  "numero_vuelo": "LA9001",
  "aerolinea": "LATAM Airlines",
  "origen": "UIO",
  "destino": "GYE",
  "fecha_salida": "2027-01-10 08:00",
  "fecha_llegada": "2027-01-10 08:50",
  "estado": "programado",
  "capacidad": 174,
  "precio_base": 72.50
}
```

Respuesta de error:

```json
{ "ok": false, "mensaje": "Datos no válidos", "errores": { "destino": "Debe ser distinto del origen" } }
```

Todas las peticiones están en la carpeta `postman/`: la colección `Vuelos.postman_collection.json` (en Postman: Import) y `api.http`.

const express = require('express');
const cors = require('cors');
const rutas = require('./routes/vuelos.routes');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', rutas);
app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;

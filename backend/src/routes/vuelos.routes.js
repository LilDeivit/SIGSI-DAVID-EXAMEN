const router = require('express').Router();
const c = require('../controllers/vuelos.controller');

// Express 4 no captura errores de funciones async: esta envoltura los manda al manejador
const envolver = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/estadisticas', envolver(c.estadisticas));
router.get('/vuelos', envolver(c.listar));
router.get('/vuelos/:id', envolver(c.obtener));
router.post('/vuelos', envolver(c.crear));
router.put('/vuelos/:id', envolver(c.actualizar));
router.patch('/vuelos/:id', envolver(c.modificar));
router.delete('/vuelos/:id', envolver(c.eliminar));

module.exports = router;

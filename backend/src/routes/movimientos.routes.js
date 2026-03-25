const router = require('express').Router();
const ctrl = require('../controllers/movimientos.controller');
const auth = require('../middleware/auth.middleware');

router.use(auth);
router.get('/', ctrl.getHistorial);
router.post('/entrada', ctrl.registrarEntrada);
router.post('/salida', ctrl.registrarSalida);

module.exports = router;

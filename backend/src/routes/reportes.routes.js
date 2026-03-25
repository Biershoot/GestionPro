const router = require('express').Router();
const ctrl = require('../controllers/reportes.controller');
const auth = require('../middleware/auth.middleware');

router.use(auth);
router.get('/inventario', ctrl.getReporteInventario);
router.get('/categorias', ctrl.getReporteCategorias);

module.exports = router;

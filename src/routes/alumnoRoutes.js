const router = require('express').Router();
const c = require('../controllers/alumnoController');

router.get('/', c.listar);
router.get('/:codigo', c.buscar);
router.post('/', c.crear);
router.put('/:codigo', c.actualizar);
router.delete('/:codigo', c.eliminar);

module.exports = router;

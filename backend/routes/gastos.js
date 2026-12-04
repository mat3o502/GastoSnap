const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const subirFoto = require('../middleware/upload');
const { listar, crear, eliminar } = require('../controllers/gastosController');

router.use(auth);
router.get('/', listar);
router.post('/', subirFoto, crear);
router.delete('/:id', eliminar);

module.exports = router;

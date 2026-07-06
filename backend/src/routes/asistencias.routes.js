const { Router } = require('express');
const {
  listarAsistencias,
  obtenerAsistencia,
  crearAsistencia,
  actualizarAsistencia,
  eliminarAsistencia
} = require('../controllers/asistencias.controller');

const router = Router();

router.get('/', listarAsistencias);
router.get('/:id', obtenerAsistencia);
router.post('/', crearAsistencia);
router.put('/:id', actualizarAsistencia);
router.delete('/:id', eliminarAsistencia);

module.exports = router;

import express from 'express';
import controller from '../controllers/productos.controller.js';

const router = express.Router();

router.get('/', controller.findAll);
router.get('/local/:localId', controller.findByLocal);
router.get('/categoria/:categoriaId', controller.findByCategoria);
router.get('/:id', controller.findOne);
router.post('/', controller.create);
router.put('/', controller.update);
router.put('/:id', controller.update);
router.patch('/:id/disponibilidad', controller.updateDisponibilidad);
router.delete('/:id', controller.remove);

export default router;

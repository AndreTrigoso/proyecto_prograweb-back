import express from 'express';
import controller from '../controllers/pedidos.controller.js';

const router = express.Router();

router.get('/', controller.findAll);
router.get('/comensal/:comensalId', controller.findByComensal);
router.get('/local/:localId', controller.findByLocal);
router.get('/codigo/:codigo', controller.findByCodigo);
router.get('/:id', controller.findOne);
router.post('/', controller.create);
router.patch('/:id/estado', controller.updateEstado);
router.delete('/:id', controller.remove);

export default router;

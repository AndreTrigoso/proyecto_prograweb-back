import express from 'express';
import controller from '../controllers/valoraciones.controller.js';

const router = express.Router();

router.get('/', controller.findAll);
router.get('/local/:localId', controller.findByLocal);
router.get('/comensal/:comensalId', controller.findByComensal);
router.get('/:id', controller.findOne);
router.post('/', controller.create);
router.put('/', controller.update);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;

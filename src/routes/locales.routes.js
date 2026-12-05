import express from 'express';
import controller from '../controllers/locales.controller.js';

const router = express.Router();

router.get('/', controller.findAll);
router.get('/:id', controller.findOne);
router.post('/', controller.create);
router.put('/', controller.update);
router.put('/:id', controller.update);
router.patch('/:id/estado', controller.updateEstado);
router.put('/:id/horario', controller.updateHorario);
router.delete('/:id', controller.remove);

export default router;

import express from 'express';
import controller from '../controllers/usuarios.controller.js';

const router = express.Router();

router.get('/', controller.findAll);
router.get('/rol/:rol', controller.findByRol);
router.get('/:id', controller.findOne);
router.post('/', controller.create);
router.post('/login', controller.login);
router.post('/registro-local', controller.registrarLocal);
router.post('/recuperar', controller.solicitarRecuperacion);
router.get('/recuperar/:token', controller.validarTokenRecuperacion);
router.post('/restablecer', controller.restablecerPassword);
router.put('/', controller.update);
router.put('/:id', controller.update);
router.patch('/:id/bloqueo', controller.toggleBloqueo);
router.patch('/:id/password', controller.cambiarPassword);
router.delete('/:id', controller.remove);

export default router;

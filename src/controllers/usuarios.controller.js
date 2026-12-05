import service from '../services/usuarios.service.js';

const sendResponse = (respuesta, message, errorCode, res) => {
  if (!respuesta) {
    return res.status(errorCode).json({ success: false, message });
  }
  return res.status(200).json(respuesta);
};

const findAll = async (req, res) => {
  try {
    const resultado = await service.findAll();
    return sendResponse(resultado, 'No se encontraron usuarios.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findOne = async (req, res) => {
  try {
    const resultado = await service.findOne(req.params.id);
    return sendResponse(resultado, 'Usuario no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findByRol = async (req, res) => {
  try {
    const resultado = await service.findByRol(req.params.rol);
    return sendResponse(resultado, 'No se encontraron usuarios para ese rol.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const resultado = await service.create(req.body);
    return res.status(201).json(resultado);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const registrarLocal = async (req, res) => {
  try {
    const resultado = await service.registrarLocal(req.body);
    return res.status(201).json(resultado);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const resultado = await service.update(req.body, req.params.id);
    return sendResponse(resultado, 'No se pudo actualizar el usuario.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const toggleBloqueo = async (req, res) => {
  try {
    const resultado = await service.toggleBloqueo(req.params.id, req.body?.motivoBloqueo);
    return sendResponse(resultado, 'Usuario no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const cambiarPassword = async (req, res) => {
  try {
    const resultado = await service.cambiarPassword(req.params.id, req.body);
    return sendResponse(resultado, 'Usuario no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const resultado = await service.remove(req.params.id);
    return sendResponse(resultado, 'Usuario no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const resultado = await service.login(req.body);
    return resultado
      ? res.status(200).json(resultado)
      : res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos.' });
  } catch (err) {
    console.log(err);
    return res.status(err.statusCode || 400).json({ success: false, message: err.message });
  }
};

const solicitarRecuperacion = async (req, res) => {
  try {
    const resultado = await service.solicitarRecuperacion(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const validarTokenRecuperacion = async (req, res) => {
  const valido = service.validarTokenRecuperacion(req.params.token);
  return res.status(200).json({ valido });
};

const restablecerPassword = async (req, res) => {
  try {
    const resultado = await service.restablecerPassword(req.body);
    return res.status(200).json(resultado);
  } catch (err) {
    console.log(err);
    return res.status(err.statusCode || 400).json({ success: false, message: err.message });
  }
};

const controller = {
  findAll,
  findOne,
  findByRol,
  create,
  registrarLocal,
  update,
  toggleBloqueo,
  cambiarPassword,
  solicitarRecuperacion,
  validarTokenRecuperacion,
  restablecerPassword,
  remove,
  login
};

export default controller;

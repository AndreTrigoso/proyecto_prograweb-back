import service from '../services/locales.service.js';

const sendResponse = (respuesta, message, errorCode, res) => {
  if (!respuesta) {
    return res.status(errorCode).json({ success: false, message });
  }
  return res.status(200).json(respuesta);
};

const findAll = async (req, res) => {
  try {
    const resultado = await service.findAll();
    return sendResponse(resultado, 'No se encontraron locales.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findOne = async (req, res) => {
  try {
    const resultado = await service.findOne(req.params.id);
    return sendResponse(resultado, 'Local no encontrado.', 404, res);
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

const update = async (req, res) => {
  try {
    const resultado = await service.update(req.body, req.params.id);
    return sendResponse(resultado, 'No se pudo actualizar el local.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const updateEstado = async (req, res) => {
  try {
    const resultado = await service.updateEstado(req.params.id, req.body);
    return sendResponse(resultado, 'Local no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const updateHorario = async (req, res) => {
  try {
    const horario = Array.isArray(req.body) ? req.body : req.body?.horarioAtencion;
    const resultado = await service.updateHorario(req.params.id, horario);
    return sendResponse(resultado, 'Local no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const resultado = await service.remove(req.params.id);
    return sendResponse(resultado, 'Local no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const controller = {
  findAll,
  findOne,
  create,
  update,
  updateEstado,
  updateHorario,
  remove
};

export default controller;

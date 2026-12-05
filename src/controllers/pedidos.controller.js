import service from '../services/pedidos.service.js';

const sendResponse = (respuesta, message, errorCode, res) => {
  if (!respuesta) {
    return res.status(errorCode).json({ success: false, message });
  }
  return res.status(200).json(respuesta);
};

const findAll = async (req, res) => {
  try {
    const resultado = await service.findAll();
    return sendResponse(resultado, 'No se encontraron pedidos.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findOne = async (req, res) => {
  try {
    const resultado = await service.findOne(req.params.id);
    return sendResponse(resultado, 'Pedido no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findByComensal = async (req, res) => {
  try {
    const resultado = await service.findByComensal(req.params.comensalId);
    return sendResponse(resultado, 'No se encontraron pedidos del comensal.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findByLocal = async (req, res) => {
  try {
    const resultado = await service.findByLocal(req.params.localId);
    return sendResponse(resultado, 'No se encontraron pedidos para este local.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const findByCodigo = async (req, res) => {
  try {
    const resultado = await service.findByCodigo(req.params.codigo, req.query.localId || null);
    return sendResponse(resultado, 'No se encontró ningún pedido con ese código.', 404, res);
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

const updateEstado = async (req, res) => {
  try {
    const resultado = await service.updateEstado(req.params.id, req.body);
    return sendResponse(resultado, 'Pedido no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const resultado = await service.remove(req.params.id);
    return sendResponse(resultado, 'Pedido no encontrado.', 404, res);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

const controller = {
  findAll,
  findOne,
  findByComensal,
  findByLocal,
  findByCodigo,
  create,
  updateEstado,
  remove
};

export default controller;

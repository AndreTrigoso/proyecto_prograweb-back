import sequelize from '../config/database.js';
import { Local, Pedido, Producto, Valoracion, ValoracionProducto } from '../models/relaciones.js';
import repository from '../repositories/valoraciones.repository.js';

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const findByLocal = async (localId) => {
  return await repository.findByLocal(localId);
};

const findByComensal = async (comensalId) => {
  return await repository.findByComensal(comensalId);
};

const recalcularPromedioLocal = async (localId, transaction) => {
  const todas = await Valoracion.findAll({
    where: { localId },
    attributes: ['puntajeLocal'],
    transaction
  });

  const totalCalificaciones = todas.length;
  const promedio = totalCalificaciones > 0
    ? Number((todas.reduce((acc, v) => acc + Number(v.puntajeLocal), 0) / totalCalificaciones).toFixed(2))
    : 0;

  await Local.update(
    { calificacionPromedio: promedio, totalCalificaciones },
    { where: { id: localId }, transaction }
  );
};

const create = async ({ pedidoId, comensalId, localId, puntajeLocal, comentarioLocal = '', productos = [] }) => {
  const creada = await sequelize.transaction(async (t) => {
    const pedido = await Pedido.findByPk(pedidoId, { transaction: t });
    if (!pedido) throw new Error(`El pedido ${pedidoId} no existe.`);
    if (pedido.calificado) {
      throw new Error('Este pedido ya fue calificado.');
    }

    const productosCalificados = [];
    for (const item of productos) {
      const prod = await Producto.findByPk(item.productoId, { transaction: t });
      if (!prod) throw new Error(`El producto ${item.productoId} no existe.`);
      productosCalificados.push({
        productoId: prod.id,
        puntaje: item.puntaje,
        comentario: item.comentario || ''
      });
    }

    const ahora = new Date();
    const editableHasta = new Date(ahora.getTime() + 24 * 60 * 60 * 1000);

    const valoracion = await Valoracion.create(
      {
        pedidoId,
        comensalId: comensalId ?? pedido.comensalId,
        localId: localId ?? pedido.localId,
        puntajeLocal,
        comentarioLocal,
        fechaCalificacion: ahora,
        fechaEditableHasta: editableHasta,
        productosCalificados
      },
      {
        include: [{ model: ValoracionProducto, as: 'productosCalificados' }],
        transaction: t
      }
    );

    await pedido.update({ calificado: true }, { transaction: t });
    await recalcularPromedioLocal(valoracion.localId, t);

    return valoracion;
  });

  return await repository.findOne(creada.id);
};

const update = async (payload, id) => {
  const targetId = id ?? payload?.id;
  if (!targetId) return null;

  await sequelize.transaction(async (t) => {
    const valoracion = await Valoracion.findByPk(targetId, { transaction: t });
    if (!valoracion) throw new Error('Valoración no encontrada.');

    const { puntajeLocal, comentarioLocal } = payload;
    await valoracion.update(
      {
        puntajeLocal: puntajeLocal ?? valoracion.puntajeLocal,
        comentarioLocal: comentarioLocal ?? valoracion.comentarioLocal
      },
      { transaction: t }
    );

    await recalcularPromedioLocal(valoracion.localId, t);
  });

  return await repository.findOne(targetId);
};

const remove = async (id) => {
  const valoracion = await Valoracion.findByPk(id);
  if (!valoracion) return null;

  const { localId, pedidoId } = valoracion;
  await sequelize.transaction(async (t) => {
    await Valoracion.destroy({ where: { id }, transaction: t });
    await Pedido.update({ calificado: false }, { where: { id: pedidoId }, transaction: t });
    await recalcularPromedioLocal(localId, t);
  });

  return 1;
};

const service = {
  findAll,
  findOne,
  findByLocal,
  findByComensal,
  create,
  update,
  remove
};

export default service;

import sequelize from '../config/database.js';
import { Producto, GrupoOpcion, OpcionItem } from '../models/relaciones.js';
import repository from '../repositories/productos.repository.js';

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const findByLocal = async (localId) => {
  return await repository.findByLocal(localId);
};

const findByCategoria = async (categoriaId) => {
  return await repository.findByCategoria(categoriaId);
};

const create = async (payload) => {
  const creado = await sequelize.transaction(async (t) => {
    const { gruposOpciones = [], ...datosProducto } = payload;

    return await Producto.create(
      {
        ...datosProducto,
        gruposOpciones: gruposOpciones.map((g) => ({
          nombre: g.nombre,
          obligatorio: Boolean(g.obligatorio),
          tipo: g.tipo || 'unica',
          maxSeleccion: g.maxSeleccion ?? 1,
          opciones: (g.opciones || []).map((o) => ({
            nombre: o.nombre,
            precioAdicional: Number(o.precioAdicional ?? 0)
          }))
        }))
      },
      {
        include: [
          {
            model: GrupoOpcion,
            as: 'gruposOpciones',
            include: [{ model: OpcionItem, as: 'opciones' }]
          }
        ],
        transaction: t
      }
    );
  });

  return await repository.findOne(creado.id);
};

const update = async (payload, id) => {
  const targetId = id ?? payload?.id;
  if (!targetId) return null;

  await sequelize.transaction(async (t) => {
    const producto = await Producto.findByPk(targetId, { transaction: t });
    if (!producto) throw new Error('Producto no encontrado.');

    const { id: _ignored, gruposOpciones, ...datosProducto } = payload;
    await producto.update(datosProducto, { transaction: t });

    if (Array.isArray(gruposOpciones)) {
      await GrupoOpcion.destroy({ where: { productoId: targetId }, transaction: t });

      for (const grupo of gruposOpciones) {
        await GrupoOpcion.create(
          {
            productoId: targetId,
            nombre: grupo.nombre,
            obligatorio: Boolean(grupo.obligatorio),
            tipo: grupo.tipo || 'unica',
            maxSeleccion: grupo.maxSeleccion ?? 1,
            opciones: (grupo.opciones || []).map((o) => ({
              nombre: o.nombre,
              precioAdicional: Number(o.precioAdicional ?? 0)
            }))
          },
          {
            include: [{ model: OpcionItem, as: 'opciones' }],
            transaction: t
          }
        );
      }
    }
  });

  return await repository.findOne(targetId);
};

const updateDisponibilidad = async (id, disponibilidad) => {
  const producto = await Producto.findByPk(id);
  if (!producto) return null;

  await producto.update({ disponibilidad });
  return await repository.findOne(id);
};

const remove = async (id) => {
  return await repository.remove(id);
};

const service = {
  findAll,
  findOne,
  findByLocal,
  findByCategoria,
  create,
  update,
  updateDisponibilidad,
  remove
};

export default service;

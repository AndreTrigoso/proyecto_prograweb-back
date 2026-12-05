import { Categoria, Producto } from '../models/relaciones.js';
import repository from '../repositories/categorias.repository.js';

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const findByLocal = async (localId) => {
  return await repository.findByLocal(localId);
};

const create = async (payload) => {
  const nombreNormalizado = String(payload.nombre || '').trim();
  if (!nombreNormalizado) {
    throw new Error('El nombre de la categoría es obligatorio.');
  }
  if (!payload.localId) {
    throw new Error('El localId es obligatorio.');
  }

  const existentes = await Categoria.findAll({ where: { localId: payload.localId } });
  const duplicada = existentes.some(
    (c) => c.nombre.trim().toLowerCase() === nombreNormalizado.toLowerCase()
  );
  if (duplicada) {
    throw new Error('Ya existe una categoría con ese nombre en este local.');
  }

  const siguienteOrden = payload.orden ?? (Math.max(0, ...existentes.map((c) => Number(c.orden) || 0)) + 1);

  const creada = await Categoria.create({
    localId: payload.localId,
    nombre: nombreNormalizado,
    orden: siguienteOrden
  });

  return await repository.findOne(creada.id);
};

const update = async (payload, id) => {
  const targetId = id ?? payload?.id;
  if (!targetId) return null;

  const actual = await Categoria.findByPk(targetId);
  if (!actual) return null;

  const cambios = {};
  if (payload.nombre !== undefined) {
    const nombreNormalizado = String(payload.nombre).trim();
    if (!nombreNormalizado) {
      throw new Error('El nombre de la categoría es obligatorio.');
    }
    const existentes = await Categoria.findAll({ where: { localId: actual.localId } });
    const duplicada = existentes.some(
      (c) => c.id !== actual.id && c.nombre.trim().toLowerCase() === nombreNormalizado.toLowerCase()
    );
    if (duplicada) {
      throw new Error('Ya existe una categoría con ese nombre en este local.');
    }
    cambios.nombre = nombreNormalizado;
  }

  if (payload.orden !== undefined) {
    cambios.orden = payload.orden;
  }

  await actual.update(cambios);
  return await repository.findOne(targetId);
};

const remove = async (id) => {
  const categoria = await Categoria.findByPk(id);
  if (!categoria) return null;

  const productosAsociados = await Producto.count({ where: { categoriaId: id } });
  if (productosAsociados > 0) {
    throw new Error('No puedes eliminar una categoría que contiene productos.');
  }

  return await repository.remove(id);
};

const service = {
  findAll,
  findOne,
  findByLocal,
  create,
  update,
  remove
};

export default service;

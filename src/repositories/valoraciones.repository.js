import { Usuario, Local, Pedido, Producto, Valoracion, ValoracionProducto } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Valoracion);

const includeCompleto = [
  {
    model: Usuario,
    as: 'comensal',
    attributes: ['id', 'nombres', 'apellidos', 'correo']
  },
  {
    model: Local,
    as: 'local',
    attributes: ['id', 'nombreComercial', 'sede']
  },
  {
    model: Pedido,
    as: 'pedido',
    attributes: ['id', 'codigoPedido', 'fechaPedido', 'total']
  },
  {
    model: ValoracionProducto,
    as: 'productosCalificados',
    include: [
      {
        model: Producto,
        as: 'producto',
        attributes: ['id', 'nombre', 'fotografia']
      }
    ]
  }
];

repository.findAll = async () => {
  try {
    return await Valoracion.findAll({
      include: includeCompleto,
      order: [['fechaCalificacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Valoracion.findByPk(id, {
      include: includeCompleto
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByLocal = async (localId) => {
  try {
    return await Valoracion.findAll({
      where: { localId },
      include: includeCompleto,
      order: [['fechaCalificacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByComensal = async (comensalId) => {
  try {
    return await Valoracion.findAll({
      where: { comensalId },
      include: includeCompleto,
      order: [['fechaCalificacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

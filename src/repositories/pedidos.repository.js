import { Usuario, Local, Producto, Pedido, PedidoDetalle } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Pedido);

const includeCompleto = [
  {
    model: Usuario,
    as: 'comensal',
    attributes: ['id', 'nombres', 'apellidos', 'correo', 'telefono', 'pedidosTotales', 'pedidosNoRecogidos']
  },
  {
    model: Local,
    as: 'local',
    attributes: ['id', 'nombreComercial', 'sede', 'ubicacionCampus', 'logotipo']
  },
  {
    model: PedidoDetalle,
    as: 'detalles',
    include: [
      {
        model: Producto,
        as: 'producto',
        attributes: ['id', 'nombre', 'precio', 'fotografia']
      }
    ]
  }
];

repository.findAll = async () => {
  try {
    return await Pedido.findAll({
      include: includeCompleto,
      order: [['fechaHoraCreacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Pedido.findByPk(id, {
      include: includeCompleto
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByComensal = async (comensalId) => {
  try {
    return await Pedido.findAll({
      where: { comensalId },
      include: includeCompleto,
      order: [['fechaHoraCreacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByLocal = async (localId) => {
  try {
    return await Pedido.findAll({
      where: { localId },
      include: includeCompleto,
      order: [['fechaHoraCreacion', 'DESC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByCodigo = async (codigo, localId = null) => {
  try {
    const raw = String(codigo).trim().toUpperCase();
    const normalized = raw.startsWith('PED-') ? raw : `PED-${raw}`;
    const where = { codigoPedido: normalized };
    if (localId) where.localId = localId;

    return await Pedido.findOne({
      where,
      include: includeCompleto
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

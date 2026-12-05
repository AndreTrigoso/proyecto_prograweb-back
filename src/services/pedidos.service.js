import sequelize from '../config/database.js';
import { Usuario, Local, Producto, Pedido, PedidoDetalle } from '../models/relaciones.js';
import repository from '../repositories/pedidos.repository.js';

const horaActualFormateada = () => {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

const fechaActualFormateada = () => {
  const now = new Date();
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${now.getFullYear()}`;
};

const generarCodigoUnico = async (transaction) => {
  let codigo;
  let existe = true;
  while (existe) {
    codigo = `PED-${Math.floor(1000 + Math.random() * 9000)}`;
    const encontrado = await Pedido.findOne({ where: { codigoPedido: codigo }, transaction });
    existe = Boolean(encontrado);
  }
  return codigo;
};

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const findByComensal = async (comensalId) => {
  return await repository.findByComensal(comensalId);
};

const findByLocal = async (localId) => {
  return await repository.findByLocal(localId);
};

const findByCodigo = async (codigo, localId = null) => {
  return await repository.findByCodigo(codigo, localId);
};

const create = async ({ comensalId, localId, horaRecojo, fechaPedido, minutosRestantes, items }) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('El pedido debe contener al menos un producto.');
  }

  const pedidoCreado = await sequelize.transaction(async (t) => {
    const comensal = await Usuario.findByPk(comensalId, { transaction: t });
    if (!comensal) throw new Error(`El comensal ${comensalId} no existe.`);
    if (comensal.estadoCuenta === 'bloqueado') {
      throw new Error('Tu cuenta está bloqueada y no puede realizar pedidos.');
    }

    const local = await Local.findByPk(localId, { transaction: t });
    if (!local) throw new Error(`El local ${localId} no existe.`);
    if (local.estado !== 'abierto') {
      throw new Error(`El local ${local.nombreComercial} no está recibiendo pedidos (${local.estado}).`);
    }

    let total = 0;
    const detalles = [];

    for (const item of items) {
      const producto = await Producto.findByPk(item.productoId, { transaction: t });
      if (!producto) {
        throw new Error(`El producto ${item.productoId} no existe.`);
      }
      if (Number(producto.localId) !== Number(localId)) {
        throw new Error(`El producto "${producto.nombre}" no pertenece al local seleccionado.`);
      }
      if (producto.disponibilidad !== 'disponible') {
        throw new Error(`El producto "${producto.nombre}" no está disponible (${producto.disponibilidad}).`);
      }

      const opcionesSeleccionadas = Array.isArray(item.opcionesSeleccionadas) ? item.opcionesSeleccionadas : [];
      const extras = opcionesSeleccionadas.reduce((acc, o) => acc + Number(o.precioAdicional || 0), 0);
      const precioUnitario = Number((Number(producto.precio) + extras).toFixed(2));
      const cantidad = Number(item.cantidad || 1);
      const subtotal = Number((precioUnitario * cantidad).toFixed(2));
      total += subtotal;

      detalles.push({
        productoId: producto.id,
        cantidad,
        precioUnitario,
        subtotal,
        opcionesSeleccionadas,
        nota: item.nota || ''
      });
    }

    const codigoPedido = await generarCodigoUnico(t);

    const pedido = await Pedido.create(
      {
        codigoPedido,
        comensalId,
        localId,
        total: Number(total.toFixed(2)),
        horaRecojo: horaRecojo || horaActualFormateada(),
        horaRecibido: horaActualFormateada(),
        fechaPedido: fechaPedido || fechaActualFormateada(),
        estado: 'recibido',
        minutosRestantes: minutosRestantes ?? 20,
        detalles
      },
      {
        include: [{ model: PedidoDetalle, as: 'detalles' }],
        transaction: t
      }
    );

    await comensal.increment('pedidosTotales', { by: 1, transaction: t });

    return pedido;
  });

  return await repository.findOne(pedidoCreado.id);
};

const updateEstado = async (id, payload) => {
  const { estado, categoriaRechazo, motivoRechazo, motivoCancelacion, horaEntrega } = payload;

  await sequelize.transaction(async (t) => {
    const pedido = await Pedido.findByPk(id, { transaction: t });
    if (!pedido) throw new Error('Pedido no encontrado.');

    const hora = horaActualFormateada();
    const cambios = { estado };

    if (estado === 'en_preparacion') {
      cambios.horaPreparacion = pedido.horaPreparacion || hora;
      cambios.horaListo = null;
    } else if (estado === 'listo') {
      cambios.horaListo = hora;
      cambios.minutosRestantes = 0;
    } else if (estado === 'recibido') {
      cambios.horaPreparacion = null;
      cambios.horaListo = null;
    } else if (estado === 'entregado') {
      cambios.horaEntrega = horaEntrega || hora;
      cambios.vencido = false;
      cambios.minutosRestantes = 0;
    } else if (estado === 'rechazado') {
      if (!motivoRechazo) {
        throw new Error('El motivo de rechazo es obligatorio.');
      }
      cambios.categoriaRechazo = categoriaRechazo || null;
      cambios.motivoRechazo = motivoRechazo;
      cambios.vencido = false;
    } else if (estado === 'cancelado') {
      cambios.motivoCancelacion = motivoCancelacion || 'Cancelado por el comensal.';
      cambios.vencido = false;
    } else if (estado === 'no_recogido') {
      cambios.vencido = false;
      await Usuario.increment('pedidosNoRecogidos', {
        by: 1,
        where: { id: pedido.comensalId },
        transaction: t
      });
    }

    await pedido.update(cambios, { transaction: t });
  });

  return await repository.findOne(id);
};

const remove = async (id) => {
  return await repository.remove(id);
};

const service = {
  findAll,
  findOne,
  findByComensal,
  findByLocal,
  findByCodigo,
  create,
  updateEstado,
  remove
};

export default service;

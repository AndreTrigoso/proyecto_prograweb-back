import sequelize from '../config/database.js';
import { Local, HorarioAtencion } from '../models/relaciones.js';
import repository from '../repositories/locales.repository.js';

const DIAS_SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

const horarioPorDefecto = () =>
  DIAS_SEMANA.map((dia, index) => ({
    dia,
    abierto: index < 5,
    horaApertura: '08:00',
    horaCierre: '18:00'
  }));

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const create = async (payload) => {
  return await sequelize.transaction(async (t) => {
    const existente = await Local.findOne({ where: { ruc: payload.ruc }, transaction: t });
    if (existente) {
      throw new Error('Ya existe un local con ese RUC.');
    }

    const { horarioAtencion, ...datosLocal } = payload;
    const horarios = Array.isArray(horarioAtencion) && horarioAtencion.length > 0
      ? horarioAtencion
      : horarioPorDefecto();

    const creado = await Local.create(
      {
        ...datosLocal,
        horarioAtencion: horarios
      },
      {
        include: [{ model: HorarioAtencion, as: 'horarioAtencion' }],
        transaction: t
      }
    );

    return creado;
  }).then((creado) => repository.findOne(creado.id));
};

const update = async (payload, id) => {
  const targetId = id ?? payload?.id;
  if (!targetId) return null;

  await sequelize.transaction(async (t) => {
    const local = await Local.findByPk(targetId, { transaction: t });
    if (!local) throw new Error('Local no encontrado.');

    const { id: _ignored, horarioAtencion, ...datosLocal } = payload;
    await local.update(datosLocal, { transaction: t });

    if (Array.isArray(horarioAtencion)) {
      await HorarioAtencion.destroy({ where: { localId: targetId }, transaction: t });
      if (horarioAtencion.length > 0) {
        await HorarioAtencion.bulkCreate(
          horarioAtencion.map((h) => ({
            dia: h.dia,
            abierto: h.abierto,
            horaApertura: h.horaApertura,
            horaCierre: h.horaCierre,
            localId: targetId
          })),
          { transaction: t }
        );
      }
    }
  });

  return await repository.findOne(targetId);
};

const updateEstado = async (id, { estado, motivoSuspension = null }) => {
  const local = await Local.findByPk(id);
  if (!local) return null;

  await local.update({
    estado,
    motivoSuspension: estado === 'suspendido'
      ? (motivoSuspension || 'Recepción de pedidos suspendida temporalmente.')
      : null
  });

  return await repository.findOne(id);
};

const updateHorario = async (id, horarioAtencion) => {
  if (!Array.isArray(horarioAtencion)) {
    throw new Error('El horario de atención debe ser un arreglo.');
  }
  return await update({ horarioAtencion }, id);
};

const remove = async (id) => {
  return await repository.remove(id);
};

const service = {
  findAll,
  findOne,
  create,
  update,
  updateEstado,
  updateHorario,
  remove
};

export default service;

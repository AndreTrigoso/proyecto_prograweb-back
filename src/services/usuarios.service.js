import crypto from 'crypto';
import sequelize from '../config/database.js';
import { Usuario, Local, HorarioAtencion } from '../models/relaciones.js';
import repository from '../repositories/usuarios.repository.js';

const tokensRecuperacion = new Map();
const VIGENCIA_TOKEN_MS = 60 * 60 * 1000;

const DIAS_SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

const horarioPorDefecto = () =>
  DIAS_SEMANA.map((dia, index) => ({
    dia,
    abierto: index < 5,
    horaApertura: '08:00',
    horaCierre: '18:00'
  }));

const sanitizarUsuario = (usuario) => {
  if (!usuario) return null;
  const json = typeof usuario.toJSON === 'function' ? usuario.toJSON() : { ...usuario };
  delete json.password;
  return json;
};

const findAll = async () => {
  return await repository.findAll();
};

const findOne = async (id) => {
  return await repository.findOne(id);
};

const findByRol = async (rol) => {
  return await repository.findByRol(rol);
};

const login = async ({ correo, email, password }) => {
  const correoNormalizado = String(correo || email || '').trim().toLowerCase();
  if (!correoNormalizado || !password) {
    throw new Error('Correo y contraseña requeridos.');
  }

  const usuario = await repository.findByCorreo(correoNormalizado);
  if (!usuario || usuario.password !== password) {
    return null;
  }

  if (usuario.estadoCuenta === 'bloqueado') {
    const motivo = usuario.motivoBloqueo ? `: ${usuario.motivoBloqueo}` : '.';
    const err = new Error(`Tu cuenta está bloqueada${motivo}`);
    err.statusCode = 403;
    throw err;
  }

  return sanitizarUsuario(usuario);
};

const create = async (payload) => {
  const correoNormalizado = String(payload.correo || '').trim().toLowerCase();
  if (!correoNormalizado) {
    throw new Error('El correo es obligatorio.');
  }

  const existente = await repository.findByCorreo(correoNormalizado);
  if (existente) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }

  const creado = await Usuario.create({
    ...payload,
    correo: correoNormalizado
  });

  return await repository.findOne(creado.id);
};

const registrarLocal = async ({ local: datosLocal, usuario: datosUsuario }) => {
  return await sequelize.transaction(async (t) => {
    const correoNormalizado = String(datosUsuario.correo || datosLocal.correo || '').trim().toLowerCase();

    const usuarioExistente = await Usuario.findOne({ where: { correo: correoNormalizado }, transaction: t });
    if (usuarioExistente) {
      throw new Error('Ya existe una cuenta registrada con ese correo.');
    }

    const rucExistente = await Local.findOne({ where: { ruc: datosLocal.ruc }, transaction: t });
    if (rucExistente) {
      throw new Error('Ya existe un local registrado con ese RUC.');
    }

    const local = await Local.create(
      {
        ...datosLocal,
        correo: datosLocal.correo || correoNormalizado,
        estado: datosLocal.estado || 'cerrado',
        horarioAtencion: datosLocal.horarioAtencion?.length ? datosLocal.horarioAtencion : horarioPorDefecto()
      },
      {
        include: [{ model: HorarioAtencion, as: 'horarioAtencion' }],
        transaction: t
      }
    );

    const usuario = await Usuario.create(
      {
        rol: 'local',
        correo: correoNormalizado,
        password: datosUsuario.password,
        telefono: datosUsuario.telefono || datosLocal.telefono,
        nombres: datosUsuario.nombres || 'Encargado',
        apellidos: datosUsuario.apellidos || local.nombreComercial,
        localId: local.id
      },
      { transaction: t }
    );

    return {
      usuario: sanitizarUsuario(usuario),
      local
    };
  });
};

const update = async (payload, id) => {
  const targetId = id ?? payload?.id;
  if (!targetId) return null;

  const { id: _ignored, ...cambios } = payload;
  if (cambios.correo) {
    cambios.correo = String(cambios.correo).trim().toLowerCase();
  }

  const [updatedCount] = await Usuario.update(cambios, { where: { id: targetId } });
  if (!updatedCount) return null;
  return await repository.findOne(targetId);
};

const toggleBloqueo = async (id, motivoBloqueo = null) => {
  const usuario = await Usuario.findByPk(id);
  if (!usuario) return null;

  const nuevoEstado = usuario.estadoCuenta === 'activo' ? 'bloqueado' : 'activo';
  if (nuevoEstado === 'bloqueado' && !motivoBloqueo) {
    throw new Error('El motivo de bloqueo es obligatorio.');
  }

  await usuario.update({
    estadoCuenta: nuevoEstado,
    motivoBloqueo: nuevoEstado === 'bloqueado' ? motivoBloqueo : null
  });

  return await repository.findOne(id);
};

const cambiarPassword = async (id, { actual, nueva }) => {
  const usuario = await Usuario.findByPk(id);
  if (!usuario) return null;

  if (usuario.password !== actual) {
    throw new Error('La contraseña actual no es correcta.');
  }

  await usuario.update({ password: nueva });
  return await repository.findOne(id);
};

const solicitarRecuperacion = async ({ correo, email }) => {
  const correoNormalizado = String(correo || email || '').trim().toLowerCase();
  const usuario = await repository.findByCorreo(correoNormalizado);
  if (!usuario) {
    return { enviadoA: correoNormalizado, tokenDemo: null };
  }

  const token = crypto.randomBytes(16).toString('hex');
  tokensRecuperacion.set(token, {
    usuarioId: usuario.id,
    expiraEn: Date.now() + VIGENCIA_TOKEN_MS
  });

  return { enviadoA: correoNormalizado, tokenDemo: token };
};

const validarTokenRecuperacion = (token) => {
  const registro = token ? tokensRecuperacion.get(token) : null;
  return Boolean(registro && registro.expiraEn > Date.now());
};

const restablecerPassword = async ({ token, password }) => {
  const registro = token ? tokensRecuperacion.get(token) : null;
  if (!registro || registro.expiraEn <= Date.now()) {
    const err = new Error('El enlace expiró o ya fue usado. Solicita uno nuevo.');
    err.statusCode = 410;
    throw err;
  }

  await Usuario.update({ password }, { where: { id: registro.usuarioId } });
  tokensRecuperacion.delete(token);
  return { ok: true };
};

const remove = async (id) => {
  return await repository.remove(id);
};

const service = {
  findAll,
  findOne,
  findByRol,
  login,
  create,
  registrarLocal,
  update,
  toggleBloqueo,
  cambiarPassword,
  solicitarRecuperacion,
  validarTokenRecuperacion,
  restablecerPassword,
  remove
};

export default service;

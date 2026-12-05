import { Usuario, Local } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Usuario);

const includeLocal = [
  {
    model: Local,
    as: 'local',
    attributes: ['id', 'nombreComercial', 'sede', 'ubicacionCampus', 'estado']
  }
];

repository.findAll = async () => {
  try {
    return await Usuario.findAll({
      attributes: { exclude: ['password'] },
      include: includeLocal,
      order: [['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Usuario.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: includeLocal
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByCorreo = async (correo) => {
  try {
    return await Usuario.findOne({
      where: { correo: String(correo).trim().toLowerCase() },
      include: includeLocal
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByRol = async (rol) => {
  try {
    return await Usuario.findAll({
      where: { rol },
      attributes: { exclude: ['password'] },
      include: includeLocal,
      order: [['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

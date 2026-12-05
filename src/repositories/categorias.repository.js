import { Categoria, Local, Producto } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Categoria);

const includeCompleto = [
  {
    model: Local,
    as: 'local',
    attributes: ['id', 'nombreComercial']
  }
];

repository.findAll = async () => {
  try {
    return await Categoria.findAll({
      include: includeCompleto,
      order: [['localId', 'ASC'], ['orden', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Categoria.findByPk(id, {
      include: [
        ...includeCompleto,
        {
          model: Producto,
          as: 'productos'
        }
      ]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByLocal = async (localId) => {
  try {
    return await Categoria.findAll({
      where: { localId },
      include: includeCompleto,
      order: [['orden', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

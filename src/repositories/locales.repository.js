import { Local, HorarioAtencion, Categoria } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Local);

const includeCompleto = [
  {
    model: HorarioAtencion,
    as: 'horarioAtencion'
  },
  {
    model: Categoria,
    as: 'categorias'
  }
];

repository.findAll = async () => {
  try {
    return await Local.findAll({
      include: includeCompleto,
      order: [
        ['id', 'ASC'],
        [{ model: HorarioAtencion, as: 'horarioAtencion' }, 'id', 'ASC'],
        [{ model: Categoria, as: 'categorias' }, 'orden', 'ASC']
      ]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Local.findByPk(id, {
      include: includeCompleto,
      order: [
        [{ model: HorarioAtencion, as: 'horarioAtencion' }, 'id', 'ASC'],
        [{ model: Categoria, as: 'categorias' }, 'orden', 'ASC']
      ]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByRuc = async (ruc) => {
  try {
    return await Local.findOne({ where: { ruc } });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

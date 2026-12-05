import { Local, Categoria, Producto, GrupoOpcion, OpcionItem } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Producto);

const includeCompleto = [
  {
    model: Local,
    as: 'local',
    attributes: ['id', 'nombreComercial', 'sede', 'estado', 'tiempoEstimadoMin']
  },
  {
    model: Categoria,
    as: 'categoria',
    attributes: ['id', 'nombre', 'orden']
  },
  {
    model: GrupoOpcion,
    as: 'gruposOpciones',
    include: [
      {
        model: OpcionItem,
        as: 'opciones'
      }
    ]
  }
];

repository.findAll = async () => {
  try {
    return await Producto.findAll({
      include: includeCompleto,
      order: [['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findOne = async (id) => {
  try {
    return await Producto.findByPk(id, {
      include: includeCompleto
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByLocal = async (localId) => {
  try {
    return await Producto.findAll({
      where: { localId },
      include: includeCompleto,
      order: [['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

repository.findByCategoria = async (categoriaId) => {
  try {
    return await Producto.findAll({
      where: { categoriaId },
      include: includeCompleto,
      order: [['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default repository;

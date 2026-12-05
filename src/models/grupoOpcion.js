import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const GrupoOpcion = sequelize.define('grupo_opcion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  obligatorio: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  tipo: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'unica',
    validate: {
      isIn: [['unica', 'multiple']]
    }
  },
  maxSeleccion: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  }
}, {
  tableName: 'grupos_opciones'
});

export default GrupoOpcion;

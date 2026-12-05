import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Local = sequelize.define('local', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombreComercial: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ruc: {
    type: DataTypes.STRING(11),
    allowNull: false,
    unique: true
  },
  sede: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ubicacionCampus: {
    type: DataTypes.STRING,
    allowNull: false
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  telefono: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  logotipo: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  fotografias: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: []
  },
  tiempoEstimadoMin: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 15
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'cerrado',
    validate: {
      isIn: [['abierto', 'suspendido', 'cerrado']]
    }
  },
  motivoSuspension: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null
  },
  calificacionPromedio: {
    type: DataTypes.DECIMAL(3, 2),
    allowNull: false,
    defaultValue: 0
  },
  totalCalificaciones: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  }
}, {
  tableName: 'locales'
});

export default Local;

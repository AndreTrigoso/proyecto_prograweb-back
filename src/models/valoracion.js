import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Valoracion = sequelize.define('valoracion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  puntajeLocal: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  comentarioLocal: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  fechaCalificacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  fechaEditableHasta: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null
  }
}, {
  tableName: 'valoraciones'
});

export default Valoracion;

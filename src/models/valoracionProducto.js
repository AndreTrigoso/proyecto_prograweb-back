import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ValoracionProducto = sequelize.define('valoracion_producto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  puntaje: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  comentario: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  }
}, {
  tableName: 'valoracion_productos'
});

export default ValoracionProducto;

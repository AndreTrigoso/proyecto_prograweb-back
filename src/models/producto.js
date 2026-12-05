import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Producto = sequelize.define('producto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  fotografia: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  },
  tiempoPreparacionMin: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5
  },
  disponibilidad: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'disponible',
    validate: {
      isIn: [['disponible', 'agotado_dia', 'retirado']]
    }
  }
}, {
  tableName: 'productos'
});

export default Producto;

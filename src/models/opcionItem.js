import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const OpcionItem = sequelize.define('opcion_item', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  precioAdicional: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  }
}, {
  tableName: 'opciones_items'
});

export default OpcionItem;

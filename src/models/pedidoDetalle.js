import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PedidoDetalle = sequelize.define('pedido_detalle', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  precioUnitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  opcionesSeleccionadas: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: []
  },
  nota: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: ''
  }
}, {
  tableName: 'pedido_detalles'
});

export default PedidoDetalle;

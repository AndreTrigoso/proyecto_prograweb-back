import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Pedido = sequelize.define('pedido', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigoPedido: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  horaRecojo: {
    type: DataTypes.STRING(5),
    allowNull: false
  },
  horaRecibido: {
    type: DataTypes.STRING(5),
    allowNull: true,
    defaultValue: null
  },
  horaPreparacion: {
    type: DataTypes.STRING(5),
    allowNull: true,
    defaultValue: null
  },
  horaListo: {
    type: DataTypes.STRING(5),
    allowNull: true,
    defaultValue: null
  },
  horaEntrega: {
    type: DataTypes.STRING(5),
    allowNull: true,
    defaultValue: null
  },
  fechaPedido: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  fechaHoraCreacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'recibido',
    validate: {
      isIn: [['recibido', 'en_preparacion', 'listo', 'entregado', 'cancelado', 'rechazado', 'no_recogido']]
    }
  },
  minutosRestantes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 20
  },
  vencido: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  vencidoMinutos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  categoriaRechazo: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: null
  },
  motivoRechazo: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null
  },
  motivoCancelacion: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null
  },
  calificado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'pedidos'
});

export default Pedido;

import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Usuario = sequelize.define('usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  rol: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'comensal',
    validate: {
      isIn: [['visitante', 'comensal', 'local', 'administrador']]
    }
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  telefono: {
    type: DataTypes.STRING,
    allowNull: false
  },
  nombres: {
    type: DataTypes.STRING,
    allowNull: false
  },
  apellidos: {
    type: DataTypes.STRING,
    allowNull: false
  },
  pedidosTotales: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  pedidosNoRecogidos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  estadoCuenta: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'activo',
    validate: {
      isIn: [['activo', 'bloqueado']]
    }
  },
  motivoBloqueo: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null
  },
  fechaRegistro: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'usuarios'
});

export default Usuario;

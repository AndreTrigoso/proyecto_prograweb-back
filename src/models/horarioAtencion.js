import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const HorarioAtencion = sequelize.define('horario_atencion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  dia: {
    type: DataTypes.STRING(15),
    allowNull: false,
    validate: {
      isIn: [['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']]
    }
  },
  abierto: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  horaApertura: {
    type: DataTypes.STRING(5),
    allowNull: false,
    defaultValue: '08:00'
  },
  horaCierre: {
    type: DataTypes.STRING(5),
    allowNull: false,
    defaultValue: '18:00'
  }
}, {
  tableName: 'horarios_atencion'
});

export default HorarioAtencion;

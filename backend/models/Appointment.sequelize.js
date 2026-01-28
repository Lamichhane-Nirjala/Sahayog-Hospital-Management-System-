import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';
import User from './User.sequelize.js';

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  full_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  age: DataTypes.INTEGER,
  address: DataTypes.TEXT,
  contact: DataTypes.STRING(20),
  department: DataTypes.STRING(100),
  doctor: DataTypes.STRING(255),
  preferred_date: DataTypes.DATE,
  preferred_time: DataTypes.STRING(20),
  notes: DataTypes.TEXT,
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled', 'completed'),
    defaultValue: 'pending',
  },
  confirmed_date: DataTypes.DATE,
  confirmed_time: DataTypes.STRING(20),
  booking_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'appointments',
  timestamps: true,
});

Appointment.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(Appointment, { foreignKey: 'user_id' });

export default Appointment;

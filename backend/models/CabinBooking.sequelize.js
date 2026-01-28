import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';
import User from './User.sequelize.js';

const CabinBooking = sequelize.define('CabinBooking', {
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
  contact: DataTypes.STRING(20),
  address: DataTypes.TEXT,
  cabin_type: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  check_in_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  check_out_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  number_of_attendants: DataTypes.INTEGER,
  reason_for_stay: DataTypes.TEXT,
  special_preferences: DataTypes.TEXT,
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled'),
    defaultValue: 'pending',
  },
  approved_at: DataTypes.DATE,
  rejected_at: DataTypes.DATE,
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'cabin_bookings',
  timestamps: true,
});

CabinBooking.belongsTo(User, { foreignKey: 'user_id' });
User.hasMany(CabinBooking, { foreignKey: 'user_id' });

export default CabinBooking;

import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

const CabinBooking = sequelize.define(
  'CabinBooking',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    contact: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false
    },
    cabinType: {
      type: DataTypes.STRING,
      allowNull: false
    },
    checkInDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    checkOutDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    numberOfAttendants: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    reasonForStay: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    specialPreferences: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending_approval', 'approved', 'rejected', 'cancelled'),
      defaultValue: 'pending_approval'
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    tableName: 'cabin_bookings',
    timestamps: true
  }
)

export default CabinBooking

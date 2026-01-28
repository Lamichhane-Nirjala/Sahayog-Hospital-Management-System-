import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

const AmbulanceBooking = sequelize.define(
  'AmbulanceBooking',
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
    ambulanceId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    pickupLocation: {
      type: DataTypes.STRING,
      allowNull: false
    },
    dropoffLocation: {
      type: DataTypes.STRING,
      allowNull: false
    },
    pickupTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    distance: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    estimatedCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    totalCost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending_approval', 'approved', 'requested', 'accepted', 'on_the_way', 'completed', 'cancelled', 'rejected'),
      defaultValue: 'pending_approval'
    },
    approvalComments: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'completed', 'failed'),
      defaultValue: 'pending'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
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
    tableName: 'ambulance_bookings',
    timestamps: true
  }
)

export default AmbulanceBooking

import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'

const AmbulanceRequest = sequelize.define(
  'AmbulanceRequest',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contact: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pickupLocation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    dropLocation: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
    },
    ambulanceType: {
      type: DataTypes.ENUM('basic', 'advanced', 'ventilator'),
      defaultValue: 'basic',
    },
    status: {
      type: DataTypes.ENUM(
        'pending',
        'accepted',
        'in_transit',
        'completed',
        'cancelled',
        'rejected'
      ),
      defaultValue: 'pending',
    },
  },
  {
    tableName: 'AmbulanceRequests',
    timestamps: true,
  }
)

export default AmbulanceRequest

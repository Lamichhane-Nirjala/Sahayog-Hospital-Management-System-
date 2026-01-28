import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

const Ambulance = sequelize.define(
  'Ambulance',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true
    },
    registrationNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    driverName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    driverPhone: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('basic', 'advanced', 'critical'),
      defaultValue: 'basic'
    },
    status: {
      type: DataTypes.ENUM('available', 'busy', 'maintenance'),
      defaultValue: 'available'
    },
    costPerKm: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 20
    },
    equipment: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        oxygen: false,
        monitor: false,
        ventilator: false,
        defibrillator: false
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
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
    tableName: 'ambulances',
    timestamps: true
  }
)

export default Ambulance

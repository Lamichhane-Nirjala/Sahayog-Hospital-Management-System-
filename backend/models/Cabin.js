import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

const Cabin = sequelize.define(
  'Cabin',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true
    },
    cabinNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    floorNumber: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('general', 'semi_private', 'private', 'ICU'),
      defaultValue: 'general'
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    occupancy: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    costPerDay: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    amenities: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        airConditioning: true,
        tv: false,
        wifi: false,
        bathroom: true
      }
    },
    status: {
      type: DataTypes.ENUM('available', 'occupied', 'maintenance'),
      defaultValue: 'available'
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
    tableName: 'cabins',
    timestamps: true
  }
)

export default Cabin

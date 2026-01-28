import { DataTypes } from 'sequelize'
import sequelize from '../config/db.js'
import { v4 as uuidv4 } from 'uuid'

const Doctor = sequelize.define(
  'Doctor',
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
    departmentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'departments',
        key: 'id'
      }
    },
    specialization: {
      type: DataTypes.STRING,
      allowNull: true
    },
    qualification: {
      type: DataTypes.STRING,
      allowNull: true
    },
    experience: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    consultationFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 500
    },
    licenseNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },
    availableDays: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: {
        Monday: true,
        Tuesday: true,
        Wednesday: true,
        Thursday: true,
        Friday: true,
        Saturday: false,
        Sunday: false
      }
    },
    startTime: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '09:00'
    },
    endTime: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '17:00'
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
    tableName: 'doctors',
    timestamps: true
  }
)

export default Doctor

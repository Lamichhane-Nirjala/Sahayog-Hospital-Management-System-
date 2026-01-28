import User from './User.js'
import Department from './Department.js'
import Appointment from './Appointment.js'
import Ambulance from './Ambulance.js'
import AmbulanceBooking from './AmbulanceBooking.js'
import Cabin from './Cabin.js'
import CabinBooking from './CabinBooking.js'
import Report from './Report.js'
import Rating from './Rating.js'
import Transaction from './Transaction.js'
import Notification from './Notification.js'

// Define relationships
// Appointment - User
Appointment.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(Appointment, { foreignKey: 'userId', as: 'appointments' })

// AmbulanceBooking - User
AmbulanceBooking.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(AmbulanceBooking, { foreignKey: 'userId', as: 'ambulanceBookings' })

// AmbulanceBooking - Ambulance
AmbulanceBooking.belongsTo(Ambulance, { foreignKey: 'ambulanceId', as: 'ambulance' })
Ambulance.hasMany(AmbulanceBooking, { foreignKey: 'ambulanceId', as: 'bookings' })

// CabinBooking - User
CabinBooking.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(CabinBooking, { foreignKey: 'userId', as: 'cabinBookings' })

// Report - User
Report.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(Report, { foreignKey: 'userId', as: 'reports' })

// Rating - User
Rating.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(Rating, { foreignKey: 'userId', as: 'ratings' })

// Transaction - User
Transaction.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(Transaction, { foreignKey: 'userId', as: 'transactions' })

// Notification - User
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' })
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' })

// Notification - Admin (User with admin role)
Notification.belongsTo(User, { foreignKey: 'adminId', as: 'admin' })
User.hasMany(Notification, { foreignKey: 'adminId', as: 'adminNotifications' })

export {
  User,
  Department,
  Appointment,
  Ambulance,
  AmbulanceBooking,
  Cabin,
  CabinBooking,
  Report,
  Rating,
  Transaction,
  Notification
}

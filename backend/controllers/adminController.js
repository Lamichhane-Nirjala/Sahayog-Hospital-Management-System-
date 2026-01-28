import { Appointment, AmbulanceBooking, CabinBooking, User, Ambulance, Cabin, Transaction, Notification, Rating } from '../models/index.js'
import sequelize from '../config/db.js'

/* =========================
   ADMIN DASHBOARD STATS
========================= */
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.count()
    const totalAppointments = await Appointment.count()
    const pendingAppointments = await Appointment.count({ where: { status: 'pending_approval' } })
    const totalAmbulanceBookings = await AmbulanceBooking.count()
    const pendingAmbulanceRequests = await AmbulanceBooking.count({ where: { status: 'pending_approval' } })
    const totalCabinBookings = await CabinBooking.count()
    const pendingCabinRequests = await CabinBooking.count({ where: { status: 'pending_approval' } })
    const totalRevenue = await Transaction.sum('amount', { where: { status: 'completed' } }) || 0

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAppointments,
        pendingAppointments,
        totalAmbulanceBookings,
        pendingAmbulanceRequests,
        totalCabinBookings,
        pendingCabinRequests,
        totalRevenue
      }
    })
  } catch (error) {
    next(error)
  }
}

/* =========================
   APPOINTMENT MANAGEMENT
========================= */
export const getAllAppointmentsForApproval = async (req, res, next) => {
  try {
    const appointments = await Appointment.findAll({
      where: { status: 'pending' },
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }
      ],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: appointments
    })
  } catch (error) {
    next(error)
  }
}

export const approveAppointment = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { appointmentId } = req.params

    const appointment = await Appointment.findByPk(appointmentId, { transaction: t })
    if (!appointment) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.update({
      status: 'confirmed'
    }, { transaction: t })

    const user = await User.findByPk(appointment.userId)

    // Notify user of approval
    try {
      await Notification.create({
        userId: appointment.userId,
        type: 'appointment_confirmed',
        message: 'Your appointment has been confirmed',
        relatedId: appointment.id,
        relatedModel: 'Appointment'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      message: 'Appointment confirmed successfully',
      data: appointment
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

export const rejectAppointment = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { appointmentId } = req.params

    const appointment = await Appointment.findByPk(appointmentId, { transaction: t })
    if (!appointment) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.update({
      status: 'cancelled'
    }, { transaction: t })

    // Notify user of cancellation
    try {
      await Notification.create({
        userId: appointment.userId,
        type: 'appointment_cancelled',
        message: 'Your appointment has been cancelled',
        relatedId: appointment.id,
        relatedModel: 'Appointment'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      message: 'Appointment cancelled',
      data: appointment
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

/* =========================
   AMBULANCE BOOKING MANAGEMENT
========================= */
export const getAmbulanceRequestsForApproval = async (req, res, next) => {
  try {
    const bookings = await AmbulanceBooking.findAll({
      where: { status: 'pending_approval' },
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
        { model: Ambulance, attributes: ['id', 'registrationNumber', 'type'] }
      ],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: bookings
    })
  } catch (error) {
    next(error)
  }
}

export const approveAmbulanceRequest = async (req, res, next) => {
  try {
    const { bookingId } = req.params
    const { ambulanceId, comments } = req.body

    const booking = await AmbulanceBooking.findByPk(bookingId)
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance booking not found'
      })
    }

    const ambulance = await Ambulance.findByPk(ambulanceId)
    if (!ambulance) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance not found'
      })
    }

    // Calculate cost
    const distance = booking.distance || 10 // default 10 km
    const estimatedCost = distance * ambulance.costPerKm

    await booking.update({
      ambulanceId,
      status: 'approved',
      estimatedCost,
      approvalComments: comments
    })

    // Notify user of approval
    await Notification.create({
      userId: booking.userId,
      type: 'ambulance_approved',
      title: 'Ambulance Approved',
      message: `Your ambulance request has been approved. Estimated cost: ₹${estimatedCost}`,
      relatedData: { bookingId: booking.id }
    })

    res.json({
      success: true,
      message: 'Ambulance request approved',
      data: booking
    })
  } catch (error) {
    next(error)
  }
}

export const rejectAmbulanceRequest = async (req, res, next) => {
  try {
    const { bookingId } = req.params
    const { reason } = req.body

    const booking = await AmbulanceBooking.findByPk(bookingId)
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance booking not found'
      })
    }

    await booking.update({
      status: 'rejected',
      rejectionReason: reason
    })

    // Notify user of rejection
    await Notification.create({
      userId: booking.userId,
      type: 'ambulance_rejected',
      title: 'Ambulance Request Rejected',
      message: `Your ambulance request has been rejected. Reason: ${reason}`,
      relatedData: { bookingId: booking.id }
    })

    res.json({
      success: true,
      message: 'Ambulance request rejected',
      data: booking
    })
  } catch (error) {
    next(error)
  }
}

/* =========================
   CABIN BOOKING MANAGEMENT
========================= */
export const getCabinRequestsForApproval = async (req, res, next) => {
  try {
    const bookings = await CabinBooking.findAll({
      where: { status: 'pending_approval' },
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }
      ],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: bookings
    })
  } catch (error) {
    next(error)
  }
}

export const approveCabinRequest = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { bookingId } = req.params

    const booking = await CabinBooking.findByPk(bookingId, { transaction: t })
    if (!booking) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Cabin booking not found'
      })
    }

    await booking.update({
      status: 'approved'
    }, { transaction: t })

    // Notify user of approval
    try {
      await Notification.create({
        userId: booking.userId,
        type: 'cabin_approved',
        message: 'Your cabin booking has been approved',
        relatedId: booking.id,
        relatedModel: 'CabinBooking'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      message: 'Cabin booking approved',
      data: booking
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

export const rejectCabinRequest = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { bookingId } = req.params

    const booking = await CabinBooking.findByPk(bookingId, { transaction: t })
    if (!booking) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Cabin booking not found'
      })
    }

    await booking.update({
      status: 'rejected'
    }, { transaction: t })

    // Notify user of rejection
    try {
      await Notification.create({
        userId: booking.userId,
        type: 'cabin_rejected',
        message: 'Your cabin booking has been rejected',
        relatedId: booking.id,
        relatedModel: 'CabinBooking'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      message: 'Cabin booking rejected',
      data: booking
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

/* =========================
   USER MANAGEMENT
========================= */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: users
    })
  } catch (error) {
    next(error)
  }
}

export const deactivateUser = async (req, res, next) => {
  try {
    const { userId } = req.params
    const { reason } = req.body

    const user = await User.findByPk(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    await user.update({
      isActive: false,
      deactivationReason: reason
    })

    res.json({
      success: true,
      message: 'User deactivated successfully',
      data: user
    })
  } catch (error) {
    next(error)
  }
}

export const reactivateUser = async (req, res, next) => {
  try {
    const { userId } = req.params

    const user = await User.findByPk(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    await user.update({
      isActive: true
    })

    res.json({
      success: true,
      message: 'User reactivated successfully',
      data: user
    })
  } catch (error) {
    next(error)
  }
}

export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params

    const user = await User.findByPk(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Delete all related data first (optional: soft delete by deactivating)
    // Or permanently delete
    await user.destroy()

    res.json({
      success: true,
      message: 'User deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

/* =========================
   TRANSACTION MANAGEMENT
========================= */
export const getAllTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: transactions
    })
  } catch (error) {
    next(error)
  }
}

export const getTransactionStats = async (req, res, next) => {
  try {
    const totalRevenue = await Transaction.sum('amount', { where: { status: 'completed' } }) || 0
    const totalTransactions = await Transaction.count()
    const completedTransactions = await Transaction.count({ where: { status: 'completed' } })
    const pendingTransactions = await Transaction.count({ where: { status: 'pending' } })

    res.json({
      success: true,
      data: {
        totalRevenue,
        totalTransactions,
        completedTransactions,
        pendingTransactions
      }
    })
  } catch (error) {
    next(error)
  }
}

/* =========================
   APPOINTMENT ADDITIONAL OPERATIONS
========================= */
export const updateAppointment = async (req, res, next) => {
  try {
    const { appointmentId } = req.params
    const updates = req.body

    const appointment = await Appointment.findByPk(appointmentId)
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.update(updates)

    res.json({
      success: true,
      data: appointment,
      message: 'Appointment updated successfully'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteAppointment = async (req, res, next) => {
  try {
    const { appointmentId } = req.params

    const appointment = await Appointment.findByPk(appointmentId)
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.destroy()

    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

/* =========================
   RATING MANAGEMENT
========================= */
export const getPendingRatings = async (req, res, next) => {
  try {
    const ratings = await Rating.findAll({
      where: { status: 'pending' },
      include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: ratings
    })
  } catch (error) {
    next(error)
  }
}

export const getApprovedRatings = async (req, res, next) => {
  try {
    const ratings = await Rating.findAll({
      where: { status: 'approved' },
      include: [{ model: User, attributes: ['id', 'firstName', 'lastName', 'email'] }],
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: ratings
    })
  } catch (error) {
    next(error)
  }
}

export const approveRating = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { id } = req.params
    const rating = await Rating.findByPk(id, { transaction: t })

    if (!rating) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      })
    }

    await rating.update({ status: 'approved' }, { transaction: t })

    // Create notification
    try {
      await Notification.create({
        userId: rating.userId,
        type: 'rating_approved',
        message: `Your rating has been approved`,
        relatedId: rating.id,
        relatedModel: 'Rating'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      data: rating,
      message: 'Rating approved successfully'
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

export const rejectRating = async (req, res, next) => {
  const t = await sequelize.transaction()
  try {
    const { id } = req.params
    const rating = await Rating.findByPk(id, { transaction: t })

    if (!rating) {
      await t.rollback()
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      })
    }

    await rating.update({ status: 'rejected' }, { transaction: t })

    // Create notification
    try {
      await Notification.create({
        userId: rating.userId,
        type: 'rating_rejected',
        message: `Your rating has been rejected`,
        relatedId: rating.id,
        relatedModel: 'Rating'
      }, { transaction: t })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the transaction for notification errors
    }

    await t.commit()

    res.json({
      success: true,
      data: rating,
      message: 'Rating rejected successfully'
    })
  } catch (error) {
    await t.rollback()
    next(error)
  }
}

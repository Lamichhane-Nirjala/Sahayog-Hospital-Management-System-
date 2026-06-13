import { Ambulance, AmbulanceBooking, User, Notification } from '../models/index.js'
import { createUserActivityNotification } from '../utils/notificationHelper.js'

export const getAllAmbulances = async (req, res, next) => {
  try {
    const { status, type, limit = 10, offset = 0 } = req.query

    const whereClause = { isActive: true }
    if (status) whereClause.status = status
    if (type) whereClause.type = type

    const ambulances = await Ambulance.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: ambulances.rows,
      pagination: {
        total: ambulances.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(ambulances.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAmbulanceById = async (req, res, next) => {
  try {
    const ambulance = await Ambulance.findByPk(req.params.id)

    if (!ambulance) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance not found'
      })
    }

    res.json({
      success: true,
      data: ambulance
    })
  } catch (error) {
    next(error)
  }
}

export const createAmbulance = async (req, res, next) => {
  try {
    const { registrationNumber, driverName, driverPhone, type, costPerKm, equipment } = req.body

    if (!registrationNumber || !driverName || !driverPhone) {
      return res.status(400).json({
        success: false,
        message: 'Registration number, driver name, and phone are required'
      })
    }

    const existingAmbulance = await Ambulance.findOne({ where: { registrationNumber } })
    if (existingAmbulance) {
      return res.status(400).json({
        success: false,
        message: 'Ambulance with this registration number already exists'
      })
    }

    const ambulance = await Ambulance.create({
      registrationNumber,
      driverName,
      driverPhone,
      type,
      costPerKm,
      equipment
    })

    res.status(201).json({
      success: true,
      message: 'Ambulance created successfully',
      data: ambulance
    })
  } catch (error) {
    next(error)
  }
}

export const bookAmbulance = async (req, res, next) => {
  try {
    const { pickupLocation, dropoffLocation, reason } = req.body
    const userId = req.user.id

    // Validate required fields
    if (!pickupLocation || !dropoffLocation) {
      return res.status(400).json({
        success: false,
        message: 'Pickup and drop-off locations are required'
      })
    }

    // Create ambulance booking with simplified fields
    const booking = await AmbulanceBooking.create({
      userId,
      pickupLocation,
      dropoffLocation,
      distance: 0,
      totalCost: 0,
      status: 'pending_approval',
      notes: reason || ''
    })

    const user = await User.findByPk(userId)

    // Create notification for user
    try {
      await Notification.create({
        userId,
        type: 'ambulance_requested',
        message: 'Your ambulance request has been submitted. Waiting for admin approval.',
        relatedId: booking.id,
        relatedModel: 'AmbulanceBooking'
      })
    } catch (notifError) {
      console.error('Notification creation failed:', notifError.message)
      // Don't fail the request if notification fails
    }

    res.status(201).json({
      success: true,
      message: 'Ambulance request submitted successfully',
      data: booking
    })
  } catch (error) {
    next(error)
  }
}

export const getUserAmbulanceBookings = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = { userId }
    if (status) whereClause.status = status

    const bookings = await AmbulanceBooking.findAndCountAll({
      where: whereClause,
      include: [
        { model: Ambulance, as: 'ambulance' },
        { model: User, as: 'user' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: bookings.rows,
      pagination: {
        total: bookings.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(bookings.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAllAmbulanceBookings = async (req, res, next) => {
  try {
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = {}
    if (status) whereClause.status = status

    const bookings = await AmbulanceBooking.findAndCountAll({
      where: whereClause,
      include: [
        { model: Ambulance, as: 'ambulance' },
        { model: User, as: 'user' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: bookings.rows,
      pagination: {
        total: bookings.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(bookings.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const updateAmbulanceBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const booking = await AmbulanceBooking.findByPk(req.params.id)

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      })
    }

    await booking.update({ status })

    // Create notification for user
    const notificationMap = {
      accepted: 'Ambulance Accepted',
      on_the_way: 'Ambulance On The Way',
      completed: 'Ambulance Service Completed',
      cancelled: 'Ambulance Request Cancelled'
    }

    try {
      await Notification.create({
        userId: booking.userId,
        type: 'ambulance_accepted',
        title: notificationMap[status] || 'Ambulance Status Updated',
        message: `Your ambulance request status has been updated to ${status}`,
        relatedData: { bookingId: booking.id }
      })
    } catch (notifError) {
      console.error('[WARNING] Ambulance status notification failed:', notifError.message)
    }

    res.json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking
    })
  } catch (error) {
    next(error)
  }
}

export const updateAmbulance = async (req, res, next) => {
  try {
    const { driverName, driverPhone, status, costPerKm, isActive } = req.body
    const ambulance = await Ambulance.findByPk(req.params.id)

    if (!ambulance) {
      return res.status(404).json({
        success: false,
        message: 'Ambulance not found'
      })
    }

    await ambulance.update({
      driverName: driverName || ambulance.driverName,
      driverPhone: driverPhone || ambulance.driverPhone,
      status: status || ambulance.status,
      costPerKm: costPerKm || ambulance.costPerKm,
      isActive: isActive !== undefined ? isActive : ambulance.isActive
    })

    res.json({
      success: true,
      message: 'Ambulance updated successfully',
      data: ambulance
    })
  } catch (error) {
    next(error)
  }
}

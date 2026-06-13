import { CabinBooking, Notification } from '../models/index.js'

export const bookCabin = async (req, res, next) => {
  try {
    const { fullName, age, contact, address, cabinType, checkInDate, checkOutDate, numberOfAttendants, reasonForStay, specialPreferences } = req.body
    const userId = req.user.id

    // Validate required fields
    if (!fullName || !age || !contact || !address || !cabinType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      })
    }

    const checkIn = new Date(checkInDate)
    const checkOut = new Date(checkOutDate)
    const numberOfDays = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))

    if (numberOfDays <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      })
    }

    // Create cabin booking with form data
    const booking = await CabinBooking.create({
      userId,
      fullName,
      age: parseInt(age, 10),
      contact,
      address,
      cabinType,
      checkInDate,
      checkOutDate,
      numberOfAttendants: parseInt(numberOfAttendants, 10) || 1,
      reasonForStay: reasonForStay || '',
      specialPreferences: specialPreferences || '',
      status: 'pending_approval'
    })

    try {
      await Notification.create({
        userId,
        type: 'cabin_booked',
        title: 'Cabin Booking Request Submitted',
        message: `Your ${cabinType} booking request for ${numberOfDays} days has been submitted. Waiting for admin approval.`,
        relatedData: { bookingId: booking.id }
      })
    } catch (notifError) {
      console.error('[WARNING] Cabin booking notification failed:', notifError.message)
    }

    res.status(201).json({
      success: true,
      message: 'Cabin booked successfully',
      data: booking
    })
  } catch (error) {
    next(error)
  }
}

export const getUserCabinBookings = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = { userId }
    if (status) whereClause.status = status

    const bookings = await CabinBooking.findAndCountAll({
      where: whereClause,
      include: [
        { model: Cabin, as: 'cabin' },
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

export const getAllCabinBookings = async (req, res, next) => {
  try {
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = {}
    if (status) whereClause.status = status

    const bookings = await CabinBooking.findAndCountAll({
      where: whereClause,
      include: [
        { model: Cabin, as: 'cabin' },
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

export const updateCabinBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body
    const booking = await CabinBooking.findByPk(req.params.id, {
      include: [{ model: Cabin, as: 'cabin' }]
    })

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      })
    }

    await booking.update({ status })

    // Update cabin status based on booking status
    if (status === 'checked_in') {
      await booking.cabin.update({ status: 'occupied', occupancy: 1 })
    } else if (status === 'checked_out') {
      await booking.cabin.update({ status: 'available', occupancy: 0 })
    }

    // Create notification for user
    const notificationMap = {
      confirmed: 'Cabin Booking Confirmed',
      checked_in: 'Check-In Completed',
      checked_out: 'Check-Out Completed',
      cancelled: 'Cabin Booking Cancelled'
    }

    try {
      await Notification.create({
        userId: booking.userId,
        type: 'cabin_booked',
        title: notificationMap[status] || 'Cabin Booking Updated',
        message: `Your cabin booking status has been updated to ${status}`,
        relatedData: { bookingId: booking.id }
      })
    } catch (notifError) {
      console.error('[WARNING] Cabin status notification failed:', notifError.message)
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

export const updateCabin = async (req, res, next) => {
  try {
    const { costPerDay, amenities, status, isActive } = req.body
    const cabin = await Cabin.findByPk(req.params.id)

    if (!cabin) {
      return res.status(404).json({
        success: false,
        message: 'Cabin not found'
      })
    }

    await cabin.update({
      costPerDay: costPerDay || cabin.costPerDay,
      amenities: amenities || cabin.amenities,
      status: status || cabin.status,
      isActive: isActive !== undefined ? isActive : cabin.isActive
    })

    res.json({
      success: true,
      message: 'Cabin updated successfully',
      data: cabin
    })
  } catch (error) {
    next(error)
  }
}

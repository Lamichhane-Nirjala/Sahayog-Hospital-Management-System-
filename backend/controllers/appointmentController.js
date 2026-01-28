import { Appointment, User, Notification } from '../models/index.js'

export const bookAppointment = async (req, res, next) => {
  try {
    const { fullName, age, address, contact, department, doctor, preferredDate, preferredTime, notes } = req.body
    const userId = req.user.id

    // Validate required fields
    if (!fullName || !age || !address || !contact || !preferredDate || !preferredTime) {
      return res.status(400).json({
        success: false,
        message: 'Full name, age, address, contact, date and time are required'
      })
    }

    // Create appointment with form data
    const appointment = await Appointment.create({
      userId,
      fullName,
      age: parseInt(age, 10),
      address,
      contact,
      department,
      doctor,
      preferredDate,
      preferredTime,
      notes: notes || '',
      status: 'pending'
    })

    // Create notification for user
    await Notification.create({
      userId,
      type: 'appointment_booked',
      title: 'Appointment Booked',
      message: `Your appointment request has been submitted. Waiting for admin confirmation.`,
      relatedData: { appointmentId: appointment.id }
    })

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment
    })
  } catch (error) {
    next(error)
  }
}

export const getUserAppointments = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { status, limit = 10, offset = 0 } = req.query

    const whereClause = { userId }
    if (status) whereClause.status = status

    const appointments = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'user' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: appointments.rows,
      pagination: {
        total: appointments.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(appointments.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [
        { model: Doctor, as: 'doctor', include: [{ model: User, as: 'user' }] },
        { model: User, as: 'user' }
      ]
    })

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    res.json({
      success: true,
      data: appointment
    })
  } catch (error) {
    next(error)
  }
}

export const getAllAppointments = async (req, res, next) => {
  try {
    const { userId, status, limit = 10, offset = 0 } = req.query

    const whereClause = {}
    if (userId) whereClause.userId = userId
    if (status) whereClause.status = status

    const appointments = await Appointment.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'user' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: appointments.rows,
      pagination: {
        total: appointments.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(appointments.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.update({ status: 'cancelled' })

    // Create notification
    await Notification.create({
      userId: appointment.userId,
      type: 'appointment_cancelled',
      title: 'Appointment Cancelled',
      message: 'Your appointment has been cancelled',
      relatedData: { appointmentId: appointment.id }
    })

    res.json({
      success: true,
      message: 'Appointment cancelled successfully'
    })
  } catch (error) {
    next(error)
  }
}

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, prescription, notes } = req.body

    const appointment = await Appointment.findByPk(req.params.id)

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      })
    }

    await appointment.update({
      status,
      prescription: prescription || appointment.prescription,
      notes: notes || appointment.notes
    })

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: appointment
    })
  } catch (error) {
    next(error)
  }
}

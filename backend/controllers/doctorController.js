import { Doctor, User, Department, Appointment, Rating } from '../models/index.js'
import { Op } from 'sequelize'

export const createDoctor = async (req, res, next) => {
  try {
    const { userId, departmentId, specialization, qualification, experience, consultationFee, licenseNumber } = req.body

    if (!userId || !departmentId) {
      return res.status(400).json({
        success: false,
        message: 'User ID and Department ID are required'
      })
    }

    const existingDoctor = await Doctor.findOne({ where: { userId } })
    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: 'User is already a doctor'
      })
    }

    const doctor = await Doctor.create({
      userId,
      departmentId,
      specialization,
      qualification,
      experience,
      consultationFee,
      licenseNumber
    })

    // Update user role
    await User.update({ role: 'doctor' }, { where: { id: userId } })

    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor
    })
  } catch (error) {
    next(error)
  }
}

export const getAllDoctors = async (req, res, next) => {
  try {
    const { departmentId, specialization, isActive = true, limit = 10, offset = 0 } = req.query

    const whereClause = { isActive }
    if (departmentId) whereClause.departmentId = departmentId
    if (specialization) whereClause.specialization = { [Op.iLike]: `%${specialization}%` }

    const doctors = await Doctor.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Department, as: 'department' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: doctors.rows,
      pagination: {
        total: doctors.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(doctors.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Department, as: 'department' },
        { model: Rating, as: 'ratings' }
      ]
    })

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      })
    }

    // Calculate average rating
    const avgRating = doctor.ratings.length > 0
      ? (doctor.ratings.reduce((sum, r) => sum + r.rating, 0) / doctor.ratings.length).toFixed(2)
      : 0

    res.json({
      success: true,
      data: {
        ...doctor.toJSON(),
        averageRating: avgRating,
        totalReviews: doctor.ratings.length
      }
    })
  } catch (error) {
    next(error)
  }
}

export const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByPk(req.params.id)

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      })
    }

    const { specialization, qualification, experience, consultationFee, availableDays, startTime, endTime, isActive } = req.body

    await doctor.update({
      specialization: specialization || doctor.specialization,
      qualification: qualification || doctor.qualification,
      experience: experience || doctor.experience,
      consultationFee: consultationFee || doctor.consultationFee,
      availableDays: availableDays || doctor.availableDays,
      startTime: startTime || doctor.startTime,
      endTime: endTime || doctor.endTime,
      isActive: isActive !== undefined ? isActive : doctor.isActive
    })

    res.json({
      success: true,
      message: 'Doctor updated successfully',
      data: doctor
    })
  } catch (error) {
    next(error)
  }
}

export const getDoctorsByDepartment = async (req, res, next) => {
  try {
    const { departmentId } = req.params
    const { limit = 10, offset = 0 } = req.query

    const doctors = await Doctor.findAndCountAll({
      where: { departmentId, isActive: true },
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Department, as: 'department' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: doctors.rows,
      pagination: {
        total: doctors.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(doctors.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

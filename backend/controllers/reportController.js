import { Report, User, Appointment } from '../models/index.js'
import { createUserActivityNotification } from '../utils/notificationHelper.js'

export const createReport = async (req, res, next) => {
  try {
    const { userId, doctorId, appointmentId, reportType, description, findings, fileUrl } = req.body

    if (!userId || !reportType) {
      return res.status(400).json({
        success: false,
        message: 'User ID and report type are required'
      })
    }

    const report = await Report.create({
      userId,
      doctorId,
      appointmentId,
      reportType,
      reportDate: new Date(),
      description,
      findings,
      fileUrl,
      status: 'completed'
    })

    const user = await User.findByPk(userId)

    // Create user activity notification for admin
    await createUserActivityNotification(userId, 'report_uploaded', {
      userName: `${user.firstName} ${user.lastName}`,
      reportType
    })

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: report
    })
  } catch (error) {
    next(error)
  }
}

export const getUserReports = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { limit = 10, offset = 0 } = req.query

    const reports = await Report.findAndCountAll({
      where: { userId },
      include: [
        { model: Doctor, as: 'doctor' },
        { model: User, as: 'user' },
        { model: Appointment, as: 'appointment' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['reportDate', 'DESC']]
    })

    res.json({
      success: true,
      data: reports.rows,
      pagination: {
        total: reports.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(reports.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAllReports = async (req, res, next) => {
  try {
    const { userId, doctorId, reportType, status, limit = 10, offset = 0 } = req.query

    const whereClause = {}
    if (userId) whereClause.userId = userId
    if (doctorId) whereClause.doctorId = doctorId
    if (reportType) whereClause.reportType = reportType
    if (status) whereClause.status = status

    const reports = await Report.findAndCountAll({
      where: whereClause,
      include: [
        { model: Doctor, as: 'doctor' },
        { model: User, as: 'user' },
        { model: Appointment, as: 'appointment' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['reportDate', 'DESC']]
    })

    res.json({
      success: true,
      data: reports.rows,
      pagination: {
        total: reports.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(reports.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findByPk(req.params.id, {
      include: [
        { model: Doctor, as: 'doctor' },
        { model: User, as: 'user' },
        { model: Appointment, as: 'appointment' }
      ]
    })

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      })
    }

    // Mark as viewed by user
    if (!report.isViewedByUser && report.userId === req.user.id) {
      await report.update({ isViewedByUser: true })
    }

    res.json({
      success: true,
      data: report
    })
  } catch (error) {
    next(error)
  }
}

export const updateReport = async (req, res, next) => {
  try {
    const { description, findings, fileUrl, status } = req.body
    const report = await Report.findByPk(req.params.id)

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      })
    }

    await report.update({
      description: description || report.description,
      findings: findings || report.findings,
      fileUrl: fileUrl || report.fileUrl,
      status: status || report.status
    })

    res.json({
      success: true,
      message: 'Report updated successfully',
      data: report
    })
  } catch (error) {
    next(error)
  }
}

export const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findByPk(req.params.id)

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      })
    }

    await report.destroy()

    res.json({
      success: true,
      message: 'Report deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

import { Notification, User } from '../models/index.js'

export const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id
    const { isRead, limit = 20, offset = 0 } = req.query

    const whereClause = { userId }
    if (isRead !== undefined) whereClause.isRead = isRead === 'true'

    const notifications = await Notification.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: notifications.rows,
      pagination: {
        total: notifications.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(notifications.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const getAdminNotifications = async (req, res, next) => {
  try {
    const adminId = req.user.id
    const { isRead, limit = 20, offset = 0 } = req.query

    const whereClause = { adminId }
    if (isRead !== undefined) whereClause.isRead = isRead === 'true'

    const notifications = await Notification.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    })

    res.json({
      success: true,
      data: notifications.rows,
      pagination: {
        total: notifications.count,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(notifications.count / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findByPk(req.params.id)

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    await notification.update({
      isRead: true,
      readAt: new Date()
    })

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    })
  } catch (error) {
    next(error)
  }
}

export const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id

    await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { userId, isRead: false } }
    )

    res.json({
      success: true,
      message: 'All notifications marked as read'
    })
  } catch (error) {
    next(error)
  }
}

export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findByPk(req.params.id)

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      })
    }

    await notification.destroy()

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}

export const getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user.id

    const unreadCount = await Notification.count({
      where: { userId, isRead: false }
    })

    res.json({
      success: true,
      unreadCount
    })
  } catch (error) {
    next(error)
  }
}

export const getAdminUnreadCount = async (req, res, next) => {
  try {
    const adminId = req.user.id

    const unreadCount = await Notification.count({
      where: { adminId, isRead: false }
    })

    res.json({
      success: true,
      unreadCount
    })
  } catch (error) {
    next(error)
  }
}

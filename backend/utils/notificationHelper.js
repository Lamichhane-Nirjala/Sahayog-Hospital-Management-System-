import { Notification, User } from '../models/index.js'

export const createNotification = async (userId, type, title, message, relatedData = null) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      relatedData
    })
    return notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

export const notifyAdmin = async (type, title, message, relatedData = null) => {
  try {
    const admins = await User.findAll({
      where: { role: 'admin', isActive: true }
    })

    const notifications = admins.map(admin => ({
      adminId: admin.id,
      type,
      title,
      message,
      relatedData
    }))

    await Notification.bulkCreate(notifications)
  } catch (error) {
    console.error('Error notifying admin:', error)
    throw error
  }
}

export const createUserActivityNotification = async (userId, activityType, details) => {
  const notificationMap = {
    appointment_booked: {
      type: 'appointment_booked',
      title: 'Appointment Booked',
      message: `A new appointment has been booked by ${details.userName}`
    },
    ambulance_requested: {
      type: 'ambulance_requested',
      title: 'Ambulance Requested',
      message: `An ambulance has been requested by ${details.userName}`
    },
    cabin_booked: {
      type: 'cabin_booked',
      title: 'Cabin Booked',
      message: `A cabin has been booked by ${details.userName}`
    },
    payment_completed: {
      type: 'payment_received',
      title: 'Payment Received',
      message: `Payment of ₹${details.amount} received from ${details.userName}`
    },
    report_uploaded: {
      type: 'report_uploaded',
      title: 'Report Uploaded',
      message: `A new ${details.reportType} report has been uploaded for ${details.userName}`
    },
    review_posted: {
      type: 'review_posted',
      title: 'Review Posted',
      message: `${details.userName} posted a review with rating ${details.rating}/5`
    }
  }

  const notifData = notificationMap[activityType]
  if (notifData) {
    await notifyAdmin(
      notifData.type,
      notifData.title,
      notifData.message,
      details
    )
  }
}

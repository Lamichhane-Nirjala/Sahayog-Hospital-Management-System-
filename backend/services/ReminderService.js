import reminderModel from '../models/AppointmentReminder.js'
import notificationModel from '../models/Notification.js'

class ReminderService {
  constructor() {
    this.isRunning = false
  }

  start() {
    if (this.isRunning) return

    this.isRunning = true
    console.log('🔔 Appointment Reminder Service Started')

    // Check for pending reminders every minute
    this.interval = setInterval(() => {
      this.sendPendingReminders()
    }, 60000) // 60 seconds

    // Run immediately on startup
    this.sendPendingReminders()
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval)
      this.isRunning = false
      console.log('🛑 Appointment Reminder Service Stopped')
    }
  }

  async sendPendingReminders() {
    try {
      const reminders = await reminderModel.getPendingReminders()

      if (reminders.length === 0) {
        return
      }

      console.log(`📬 Processing ${reminders.length} pending reminders...`)

      let successCount = 0
      let failCount = 0
      for (const reminder of reminders) {
        try {
          await this.sendReminder(reminder)
          await reminderModel.markReminderAsSent(reminder.id)
          successCount++
          console.log(`✅ Reminder sent for appointment ${reminder.appointment_id} to ${reminder.email}`)
        } catch (error) {
          failCount++
          console.error(`❌ Failed to send reminder ${reminder.id}:`, error.message)
        }
      }
      if (failCount > 0) {
        console.warn(`⚠️ Reminder batch: ${successCount} sent, ${failCount} failed out of ${reminders.length}`)
      }
    } catch (error) {
      console.error('❌ Error fetching pending reminders:', error.message, error.stack)
    }
  }

  async sendReminder(reminder) {
    // Create a notification for the user
    try {
      await notificationModel.createNotification({
        userId: reminder.user_id,
        type: 'appointment_reminder',
        title: 'Appointment Reminder',
        message: `Your appointment with ${reminder.doctor} in ${reminder.department} is scheduled for ${reminder.preferred_date} at ${reminder.preferred_time}. Please don't forget!`,
        relatedId: reminder.appointment_id,
        relatedType: 'appointment',
      })

      // TODO: Implement email sending if needed
      // You can integrate email service here (e.g., Nodemailer)
      console.log(`📧 Email reminder would be sent to ${reminder.email}`)
    } catch (error) {
      console.error(`Error creating notification for reminder ${reminder.id}:`, error)
      throw error
    }
  }
}

export default new ReminderService()

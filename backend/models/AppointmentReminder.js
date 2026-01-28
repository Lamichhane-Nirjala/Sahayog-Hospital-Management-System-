import pool from '../config/postgres.js'

class AppointmentReminder {
  async createReminder({ appointmentId, userId, reminderTime, reminderType = 'email' }) {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `INSERT INTO appointment_reminders (appointment_id, user_id, reminder_time, reminder_type, created_at, updated_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         RETURNING id, appointment_id, user_id, reminder_time, is_sent, reminder_type, created_at, updated_at`,
        [appointmentId, userId, reminderTime, reminderType]
      )
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  async getRemindersForUser(userId) {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `SELECT r.id, r.appointment_id, r.user_id, r.reminder_time, r.is_sent, r.reminder_type,
                a.full_name, a.doctor, a.department, a.preferred_date, a.preferred_time,
                u.email, u.name
         FROM appointment_reminders r
         JOIN appointments a ON r.appointment_id = a.id
         JOIN users u ON r.user_id = u.id
         WHERE r.user_id = $1 AND r.is_sent = false
         ORDER BY r.reminder_time ASC`,
        [userId]
      )
      return result.rows
    } finally {
      client.release()
    }
  }

  async getPendingReminders() {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `SELECT r.id, r.appointment_id, r.user_id, r.reminder_time, r.is_sent, r.reminder_type,
                a.full_name, a.doctor, a.department, a.preferred_date, a.preferred_time,
                u.email, u.name, u.phone
         FROM appointment_reminders r
         JOIN appointments a ON r.appointment_id = a.id
         JOIN users u ON r.user_id = u.id
         WHERE r.is_sent = false AND r.reminder_time <= CURRENT_TIMESTAMP
         ORDER BY r.reminder_time ASC`
      )
      return result.rows
    } finally {
      client.release()
    }
  }

  async markReminderAsSent(reminderId) {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `UPDATE appointment_reminders 
         SET is_sent = true, sent_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING id, appointment_id, user_id, reminder_time, is_sent, sent_at, reminder_type`,
        [reminderId]
      )
      return result.rows[0]
    } finally {
      client.release()
    }
  }

  async getAppointmentReminders(appointmentId) {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `SELECT id, appointment_id, user_id, reminder_time, is_sent, sent_at, reminder_type, created_at, updated_at
         FROM appointment_reminders
         WHERE appointment_id = $1
         ORDER BY reminder_time DESC`,
        [appointmentId]
      )
      return result.rows
    } finally {
      client.release()
    }
  }

  async deleteReminder(reminderId) {
    const client = await pool.connect()
    try {
      const result = await client.query(
        `DELETE FROM appointment_reminders WHERE id = $1
         RETURNING id, appointment_id, user_id, reminder_time, is_sent, reminder_type`,
        [reminderId]
      )
      return result.rows[0]
    } finally {
      client.release()
    }
  }
}

export default new AppointmentReminder()

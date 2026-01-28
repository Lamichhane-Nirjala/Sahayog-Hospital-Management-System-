import express from 'express'
import { getNotifications, getAdminNotifications, markAsRead, markAllAsRead, deleteNotification, getUnreadCount, getAdminUnreadCount } from '../controllers/notificationController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /admin and /:id)
router.get('/unread-count', authenticate, getUnreadCount)
router.get('/admin/unread-count', authenticate, authorizeAdmin, getAdminUnreadCount)
router.put('/read-all', authenticate, markAllAsRead)
router.get('/admin', authenticate, authorizeAdmin, getAdminNotifications)

// Generic routes
router.get('/', authenticate, getNotifications)
router.put('/:id/read', authenticate, markAsRead)
router.delete('/:id', authenticate, deleteNotification)

export default router

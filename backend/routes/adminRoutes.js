import express from 'express'
import {
	getAllUsers,
	updateUserAdmin,
	deleteUserAdmin,
	getAllReports,
	createReport,
	updateReport,
	deleteReport,
} from '../controllers/adminController.js'
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js'

const router = express.Router()

// All admin routes require auth + admin role
router.use(authMiddleware, requireAdmin)

// User management
router.get('/users', getAllUsers)
router.put('/users/:userId', updateUserAdmin)
router.delete('/users/:userId', deleteUserAdmin)

// Medical report management
router.get('/reports', getAllReports)
router.post('/reports', createReport)
router.put('/reports/:reportId', updateReport)
router.delete('/reports/:reportId', deleteReport)

export default router

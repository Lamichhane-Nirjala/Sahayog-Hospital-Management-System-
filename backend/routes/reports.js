import express from 'express'
import { createReport, getUserReports, getAllReports, getReportById, updateReport, deleteReport } from '../controllers/reportController.js'
import { authenticate, authorizeAdmin, authorizeDoctor } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /:id)
router.post('/', authenticate, authorizeDoctor, createReport)
router.get('/my-reports', authenticate, getUserReports)
router.get('/all', authenticate, authorizeAdmin, getAllReports)

// Generic routes
router.get('/:id', authenticate, getReportById)
router.put('/:id', authenticate, authorizeDoctor, updateReport)
router.delete('/:id', authenticate, authorizeAdmin, deleteReport)

export default router

import express from 'express'
import { createDoctor, getAllDoctors, getDoctorById, updateDoctor, getDoctorsByDepartment } from '../controllers/doctorController.js'
import { authenticate, authorizeAdmin, authorizeDoctor } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /:id)
router.post('/', authenticate, authorizeAdmin, createDoctor)
router.get('/department/:departmentId', getDoctorsByDepartment)

// Generic routes
router.get('/', getAllDoctors)
router.get('/:id', getDoctorById)
router.put('/:id', authenticate, authorizeDoctor, updateDoctor)

export default router

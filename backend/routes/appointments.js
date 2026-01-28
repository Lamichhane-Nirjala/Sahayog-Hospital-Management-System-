import express from 'express'
import { bookAppointment, getUserAppointments, getAppointmentById, getAllAppointments, cancelAppointment, updateAppointmentStatus } from '../controllers/appointmentController.js'
import { authenticate, authorizeAdmin, authorizeDoctor } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /:id)
router.post('/book', authenticate, bookAppointment)
router.get('/my-appointments', authenticate, getUserAppointments)
router.get('/all', authenticate, authorizeAdmin, getAllAppointments)

// Generic routes
router.get('/:id', authenticate, getAppointmentById)
router.put('/:id', authenticate, authorizeDoctor, updateAppointmentStatus)
router.delete('/:id', authenticate, cancelAppointment)

export default router

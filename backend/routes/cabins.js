import express from 'express'
import { bookCabin, getUserCabinBookings, getAllCabinBookings, updateCabinBookingStatus, updateCabin } from '../controllers/cabinController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

// Cabin booking endpoints
router.post('/book', authenticate, bookCabin)
router.get('/bookings', authenticate, getUserCabinBookings)
router.get('/booking/all', authenticate, authorizeAdmin, getAllCabinBookings)
router.put('/booking/:id/status', authenticate, authorizeAdmin, updateCabinBookingStatus)
router.put('/:id', authenticate, authorizeAdmin, updateCabin)

export default router

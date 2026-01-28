import express from 'express'
import { getAllAmbulances, getAmbulanceById, createAmbulance, bookAmbulance, getUserAmbulanceBookings, getAllAmbulanceBookings, updateAmbulanceBookingStatus, updateAmbulance } from '../controllers/ambulanceController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

// Ambulance booking endpoints (must come before /:id routes)
router.post('/request', authenticate, bookAmbulance)
router.get('/my-requests', authenticate, getUserAmbulanceBookings)
router.get('/booking/all', authenticate, authorizeAdmin, getAllAmbulanceBookings)
router.put('/booking/:id/status', authenticate, authorizeAdmin, updateAmbulanceBookingStatus)

// Ambulance endpoints
router.post('/', authenticate, authorizeAdmin, createAmbulance)
router.get('/', getAllAmbulances)
router.put('/:id', authenticate, authorizeAdmin, updateAmbulance)
router.get('/:id', getAmbulanceById)

export default router

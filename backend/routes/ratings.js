import express from 'express'
import { createRating, getDoctorRatings, getUserRatings, updateRating, deleteRating } from '../controllers/ratingController.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /:id)
router.post('/', authenticate, createRating)
router.get('/my-ratings', authenticate, getUserRatings)
router.get('/doctor/:doctorId', getDoctorRatings)

// Generic routes
router.put('/:id', authenticate, updateRating)
router.delete('/:id', authenticate, deleteRating)

export default router

import express from 'express'
import { 
  getUserProfile, 
  updateUserProfile, 
  deleteUserProfile 
} from '../controllers/userController.js'

const router = express.Router()

// All routes require auth (handled in server.js)
router.get('/profile', getUserProfile)
router.put('/profile', updateUserProfile)
router.delete('/profile', deleteUserProfile)

export default router

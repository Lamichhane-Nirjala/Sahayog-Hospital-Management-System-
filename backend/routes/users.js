import express from 'express'
import { getUserProfile, updateUserProfile, getAllUsers, getUserById, updateUserByAdmin, deactivateUser } from '../controllers/userController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

router.get('/profile', authenticate, getUserProfile)
router.put('/profile', authenticate, updateUserProfile)
router.get('/', authenticate, authorizeAdmin, getAllUsers)
router.get('/:id', authenticate, getUserById)
router.put('/:id', authenticate, authorizeAdmin, updateUserByAdmin)
router.delete('/:id', authenticate, authorizeAdmin, deactivateUser)

export default router

import express from 'express'
import { register, login, forgotPassword, resetPassword } from '../controllers/authController.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', authenticate, resetPassword)

export default router

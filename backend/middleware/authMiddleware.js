import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      })
    }

    const token = authHeader.split(' ')[1]
    const secret = process.env.JWT_SECRET || 'sahayog-secret'
    const decoded = jwt.verify(token, secret)

    const user = await User.findByPk(decoded.id)
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      })
    }

    req.user = user
    next()
  } catch (error) {
    console.error('[AUTH] Token verification failed:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    })
  }
}

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    })
  }
  next()
}

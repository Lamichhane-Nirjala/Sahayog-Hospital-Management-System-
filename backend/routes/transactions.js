import express from 'express'
import { createTransaction, getUserTransactions, getAllTransactions, getTransactionById, updateTransactionStatus, getTransactionStats } from '../controllers/transactionController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

// Specific routes (must come before /:id)
router.post('/', authenticate, createTransaction)
router.get('/my-transactions', authenticate, getUserTransactions)
router.get('/stats/revenue', authenticate, authorizeAdmin, getTransactionStats)

// Admin routes
router.get('/', authenticate, authorizeAdmin, getAllTransactions)

// Generic routes
router.get('/:id', authenticate, getTransactionById)
router.put('/:id/status', authenticate, authorizeAdmin, updateTransactionStatus)

export default router

import express from 'express';
import {
  getTransactionHistory,
  getTransactionById,
  getAllTransactions,
  getPendingTransactions,
  approveTransaction,
  rejectTransaction,
  completeTransaction,
} from '../controllers/transactionController.js';
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ===== USER TRANSACTION ROUTES =====
router.get('/history', authMiddleware, getTransactionHistory);
router.get('/:transactionId', authMiddleware, getTransactionById);

// ===== ADMIN TRANSACTION ROUTES =====
router.get('/admin/all', authMiddleware, requireAdmin, getAllTransactions);
router.get('/admin/pending', authMiddleware, requireAdmin, getPendingTransactions);
router.put('/admin/:transactionId/approve', authMiddleware, requireAdmin, approveTransaction);
router.put('/admin/:transactionId/reject', authMiddleware, requireAdmin, rejectTransaction);
router.put('/admin/:transactionId/complete', authMiddleware, requireAdmin, completeTransaction);

export default router;

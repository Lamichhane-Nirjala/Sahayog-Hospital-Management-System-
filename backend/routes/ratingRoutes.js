import express from 'express';
import {
  submitRating,
  getUserRatings,
  getApprovedRatings,
  getAllRatings,
  getPendingRatings,
  approveRating,
  rejectRating,
} from '../controllers/ratingController.js';
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ===== USER RATING ROUTES =====
router.post('/submit', authMiddleware, submitRating);
router.get('/my-ratings', authMiddleware, getUserRatings);

// ===== PUBLIC ROUTES =====
router.get('/approved', getApprovedRatings);

// ===== ADMIN RATING ROUTES =====
router.get('/admin/all', authMiddleware, requireAdmin, getAllRatings);
router.get('/admin/pending', authMiddleware, requireAdmin, getPendingRatings);
router.put('/admin/:ratingId/approve', authMiddleware, requireAdmin, approveRating);
router.put('/admin/:ratingId/reject', authMiddleware, requireAdmin, rejectRating);

export default router;

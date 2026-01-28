import express from 'express';
import {
  getUserReports,
  getReminders,
} from '../controllers/reportController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// ===== USER REPORT ROUTES =====
router.get('/my-reports', authMiddleware, getUserReports);
router.get('/reminders', authMiddleware, getReminders);

export default router;

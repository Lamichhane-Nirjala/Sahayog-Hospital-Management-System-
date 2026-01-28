import express from 'express';
import {
  bookCabin,
  getUserCabinBookings,
  checkCabinAvailability,
  getAllCabinBookings,
  getPendingCabinBookings,
  approveCabinBooking,
  rejectCabinBooking,
} from '../controllers/cabinController.js';
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ===== USER CABIN ROUTES =====
router.post('/book', authMiddleware, bookCabin);
router.get('/my-bookings', authMiddleware, getUserCabinBookings);
router.post('/check-availability', authMiddleware, checkCabinAvailability);

// ===== ADMIN CABIN ROUTES =====
router.get('/admin/all', authMiddleware, requireAdmin, getAllCabinBookings);
router.get('/admin/pending', authMiddleware, requireAdmin, getPendingCabinBookings);
router.put('/admin/:bookingId/approve', authMiddleware, requireAdmin, approveCabinBooking);
router.put('/admin/:bookingId/reject', authMiddleware, requireAdmin, rejectCabinBooking);

export default router;

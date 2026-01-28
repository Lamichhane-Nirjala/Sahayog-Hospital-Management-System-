import express from 'express';
import {
  bookAppointment,
  getUserAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  getAllAppointments,
  confirmAppointment,
  updateAppointmentAdmin,
  deleteAppointmentAdmin,
} from '../controllers/appointmentController.js';
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ===== USER APPOINTMENT ROUTES =====
router.post('/book', authMiddleware, bookAppointment);
router.get('/my-appointments', authMiddleware, getUserAppointments);
router.get('/:appointmentId', authMiddleware, getAppointmentById);
router.put('/:appointmentId', authMiddleware, updateAppointment);
router.delete('/:appointmentId', authMiddleware, cancelAppointment);

// ===== ADMIN APPOINTMENT ROUTES =====
router.get('/admin/all', authMiddleware, requireAdmin, getAllAppointments);
router.put('/admin/:appointmentId/confirm', authMiddleware, requireAdmin, confirmAppointment);
router.put('/admin/:appointmentId', authMiddleware, requireAdmin, updateAppointmentAdmin);
router.delete('/admin/:appointmentId', authMiddleware, requireAdmin, deleteAppointmentAdmin);

export default router;

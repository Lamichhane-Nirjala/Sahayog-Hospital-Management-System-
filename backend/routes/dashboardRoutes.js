// dashboardRoutes.js - Dashboard related API routes

import express from 'express';
import {
  getDashboardData,
  requestAmbulance,
  bookAppointment,
  getUserAmbulanceRequests,
  bookCabin,
  getUserCabinBookings,
  checkCabinAvailability,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
  submitRating,
  getUserApprovedRatings,
  getReports,
  getReminders,
} from '../controllers/dashboardController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// Dashboard data
router.get('/data', getDashboardData);

// Ambulance management
router.post('/ambulance-request', authMiddleware, requestAmbulance);
router.get('/ambulance-requests', authMiddleware, getUserAmbulanceRequests);

// Appointment management
router.get('/appointments', authMiddleware, getAppointments);
router.get('/appointments/:appointmentId', authMiddleware, getAppointmentById);
router.post('/book-appointment', authMiddleware, bookAppointment);
router.put('/appointments/:appointmentId', authMiddleware, updateAppointment);
router.delete('/appointments/:appointmentId', authMiddleware, cancelAppointment);

// Cabin management
router.post('/book-cabin', authMiddleware, bookCabin);
router.get('/cabin-bookings', authMiddleware, getUserCabinBookings);
router.post('/check-cabin-availability', authMiddleware, checkCabinAvailability);

// Ratings management
router.post('/submit-rating', authMiddleware, submitRating);
router.get('/approved-ratings', authMiddleware, getUserApprovedRatings);

// Reports and reminders
router.get('/reports', authMiddleware, getReports);
router.get('/reminders', authMiddleware, getReminders);

export default router;

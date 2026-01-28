import express from 'express'
import {
  getDashboardStats,
  getAllAppointmentsForApproval,
  approveAppointment,
  rejectAppointment,
  updateAppointment,
  deleteAppointment,
  getAmbulanceRequestsForApproval,
  approveAmbulanceRequest,
  rejectAmbulanceRequest,
  getCabinRequestsForApproval,
  approveCabinRequest,
  rejectCabinRequest,
  getAllUsers,
  deactivateUser,
  reactivateUser,
  deleteUser,
  getAllTransactions,
  getTransactionStats,
  approveRating,
  rejectRating,
  getPendingRatings,
  getApprovedRatings
} from '../controllers/adminController.js'
import { authenticate, authorizeAdmin } from '../middleware/auth.js'

const router = express.Router()

// All admin routes require authentication and admin role
router.use(authenticate, authorizeAdmin)

/* ==================== Dashboard ==================== */
router.get('/dashboard/stats', getDashboardStats)

/* ==================== Appointment Approvals ==================== */
router.get('/appointments', getAllAppointmentsForApproval)
router.put('/appointments/:appointmentId/confirm', approveAppointment)
router.put('/appointments/:appointmentId/approve', approveAppointment)
router.put('/appointments/:appointmentId/reject', rejectAppointment)
router.put('/appointments/:appointmentId', updateAppointment)
router.delete('/appointments/:appointmentId', deleteAppointment)

/* ==================== Ambulance Request Approvals ==================== */
router.get('/ambulance-requests/pending', getAmbulanceRequestsForApproval)
router.put('/ambulance-requests/:bookingId/approve', approveAmbulanceRequest)
router.put('/ambulance-requests/:bookingId/reject', rejectAmbulanceRequest)

/* ==================== Cabin Booking Approvals ==================== */
router.get('/cabin-requests/pending', getCabinRequestsForApproval)
router.get('/cabin-bookings/pending', getCabinRequestsForApproval)
router.get('/cabin-bookings', getCabinRequestsForApproval)
router.put('/cabin-requests/:bookingId/approve', approveCabinRequest)
router.put('/cabin-requests/:bookingId/reject', rejectCabinRequest)
router.put('/cabin-bookings/:bookingId/approve', approveCabinRequest)
router.put('/cabin-bookings/:bookingId/reject', rejectCabinRequest)

/* ==================== Ratings ==================== */
router.get('/ratings/pending', getPendingRatings)
router.get('/ratings/approved', getApprovedRatings)
router.put('/ratings/:id/approve', approveRating)
router.put('/ratings/:id/reject', rejectRating)

/* ==================== User Management ==================== */
router.get('/users', getAllUsers)
router.put('/users/:userId/deactivate', deactivateUser)
router.put('/users/:userId/reactivate', reactivateUser)
router.delete('/users/:userId', deleteUser)

/* ==================== Transactions ==================== */
router.get('/transactions', getAllTransactions)
router.get('/transactions/stats', getTransactionStats)

export default router

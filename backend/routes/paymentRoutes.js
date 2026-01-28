import express from 'express';
import {
  processCabinPayment,
  processAmbulancePayment,
  processAppointmentPayment,
  getPaymentHistory,
  validatePaymentAmount,
} from '../controllers/paymentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All payment routes require authentication
router.use(authMiddleware);

// Payment processing
router.post('/cabin', processCabinPayment);
router.post('/ambulance', processAmbulancePayment);
router.post('/appointment', processAppointmentPayment);

// Payment information
router.get('/history', getPaymentHistory);
router.post('/validate', validatePaymentAmount);

export default router;

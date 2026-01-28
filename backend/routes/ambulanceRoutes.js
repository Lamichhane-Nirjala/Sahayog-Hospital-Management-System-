import express from 'express';
import {
  requestAmbulance,
  getUserAmbulanceRequests,
  getAllAmbulanceRequests,
  getPendingAmbulanceRequests,
  approveAmbulanceRequest,
  rejectAmbulanceRequest,
  completeAmbulanceRequest,
} from '../controllers/ambulanceController.js';
import { authMiddleware, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// 🚑 User routes
router.post('/request', authMiddleware, requestAmbulance);
router.get('/my-requests', authMiddleware, getUserAmbulanceRequests);

// 🛠️ Admin routes
router.get('/', authMiddleware, requireAdmin, getAllAmbulanceRequests);
router.get('/pending', authMiddleware, requireAdmin, getPendingAmbulanceRequests);
router.put('/:requestId/approve', authMiddleware, requireAdmin, approveAmbulanceRequest);
router.put('/:requestId/reject', authMiddleware, requireAdmin, rejectAmbulanceRequest);
router.put('/:requestId/complete', authMiddleware, requireAdmin, completeAmbulanceRequest);

export default router;

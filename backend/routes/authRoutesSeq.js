import express from 'express';
import { loginUser, registerUser } from '../controllers/authControllerSeq.js';

const router = express.Router();

router.post('/login', loginUser);
router.post('/signup', registerUser);  // Frontend uses /signup
router.post('/register', registerUser); // Alternative endpoint

export default router;

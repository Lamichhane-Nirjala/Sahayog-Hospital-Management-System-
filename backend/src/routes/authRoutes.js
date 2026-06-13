const express = require("express");
const rateLimit = require("express-rate-limit");
const authController = require("../controllers/authController");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: "Too many attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "Too many password reset attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false
});

router.post("/signup", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);
router.post("/forgot-password", passwordResetLimiter, authController.forgotPassword);
router.post("/verify-reset-code", passwordResetLimiter, authController.verifyResetCode);
router.post("/reset-password", passwordResetLimiter, authController.resetPassword);

module.exports = router;

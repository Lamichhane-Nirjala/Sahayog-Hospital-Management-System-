import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.sequelize.js';
import dotenv from 'dotenv';

dotenv.config();

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'sahayog-secret';
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

/**
 * Register User
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    console.log('[SIGNUP] Signup attempt:', { email });

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'patient',
    });

    // Generate token
    const token = signToken(user.id);

    console.log('[OK] Signup successful:', { email, userId: user.id });

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[ERROR] Signup error:', error.message);
    return res.status(400).json({
      success: false,
      message: error.message || 'Registration failed',
    });
  }
};

/**
 * Login User
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('[LOGIN] Login attempt:', { email });

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    // Find user
    const user = await User.findOne({ where: { email: email.toLowerCase() } });

    if (!user) {
      console.warn('[LOGIN] User not found:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      console.warn('[LOGIN] Invalid password for:', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Generate token
    const token = signToken(user.id);

    console.log('[OK] Login successful:', { email, userId: user.id });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[ERROR] Login error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error - please try again',
    });
  }
};

/**
 * Forgot Password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    // Check if user exists
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      // Don't reveal if email exists for security
      return res.json({
        success: true,
        message: 'If an account exists, password reset instructions will be sent',
      });
    }

    // Generate 6-digit reset code
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Store reset code with expiration (15 minutes)
    if (!global.resetCodes) {
      global.resetCodes = {};
    }
    global.resetCodes[email] = {
      code: resetCode,
      expiresAt: Date.now() + 15 * 60 * 1000,
    };

    console.log('[INFO] Password reset requested for:', email);
    console.log('[DEBUG] Reset code:', resetCode);

    return res.json({
      success: true,
      message: 'Password reset code sent (check console for code)',
      code: resetCode, // For development only
    });
  } catch (error) {
    console.error('[ERROR] Forgot password error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error processing password reset',
    });
  }
};

/**
 * Verify Reset Code
 */
export const verifyResetCode = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email and code are required',
      });
    }

    const resetData = global.resetCodes?.[email];
    if (!resetData || resetData.code !== code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset code',
      });
    }

    if (resetData.expiresAt < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Reset code has expired',
      });
    }

    return res.json({
      success: true,
      message: 'Code verified - you can now reset your password',
    });
  } catch (error) {
    console.error('[ERROR] Verify reset code error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error verifying code',
    });
  }
};

/**
 * Reset Password
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, code, and new password are required',
      });
    }

    const resetData = global.resetCodes?.[email];
    if (!resetData || resetData.code !== code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset code',
      });
    }

    if (resetData.expiresAt < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Reset code has expired',
      });
    }

    // Find user and update password
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await user.update({ password: hashedPassword });

    // Delete reset code
    delete global.resetCodes[email];

    console.log('[OK] Password reset successful for:', email);

    return res.json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    console.error('[ERROR] Reset password error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Error resetting password',
    });
  }
};

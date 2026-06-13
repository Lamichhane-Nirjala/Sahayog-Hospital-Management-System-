import jwt from 'jsonwebtoken';
import UserSeq from '../models/UserSeq.js';
import dotenv from 'dotenv';

dotenv.config();

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET environment variable is required");
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    console.log('[SIGNUP] Signup attempt:', { email });

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const user = await UserSeq.create({ name, email, password });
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

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log('[LOGIN] Login attempt:', { email });

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await UserSeq.findOne({ where: { email } });

    if (!user) {
      console.warn('❌ Login failed: User not found');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      console.warn('[ERROR] Login failed: Invalid password');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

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

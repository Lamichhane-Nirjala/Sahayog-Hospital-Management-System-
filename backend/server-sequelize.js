import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Import Sequelize and models
import sequelize from './config/db.js';
import User from './models/User.js';
import Appointment from './models/Appointment.js';
import CabinBooking from './models/CabinBooking.js';
import AmbulanceRequest from './models/AmbulanceRequest.js';
import Rating from './models/Rating.js';
import Transaction from './models/Transaction.js';
import Notification from './models/Notification.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { authMiddleware } from './middleware/authMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Initialize Database
async function initializeDatabase() {
  try {
    console.log('[DB] Testing PostgreSQL connection...');
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL');

    console.log('[DB] Syncing Sequelize models...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synced');

    // Create admin user if it doesn't exist
    const adminExists = await User.findOne({ where: { email: 'admin@sahayog.com' } });
    if (!adminExists) {
      const admin = await User.create({
        name: 'Admin',
        email: 'admin@sahayog.com',
        password: 'Admin@123',
        role: 'admin',
        isVerified: true,
      });
      console.log('✅ Admin user created: admin@sahayog.com / Admin@123');
    }
  } catch (error) {
    console.error('[ERROR] Database initialization failed:', error.message);
    process.exit(1);
  }
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/payment', paymentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Start Server
async function startServer() {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Test login: admin@sahayog.com / Admin@123`);
    });
  } catch (error) {
    console.error('[FATAL] Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

export default app;

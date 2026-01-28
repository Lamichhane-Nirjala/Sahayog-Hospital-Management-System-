import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import sequelize from './config/db.js';
import User from './models/User.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
// import adminRoutes from './routes/adminRoutes.js';
// import userRoutes from './routes/userRoutes.js';
// import notificationRoutes from './routes/notificationRoutes.js';
import { authMiddleware } from './middleware/authMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Initialize Database
const initializeDatabase = async () => {
  try {
    console.log('[DB] Testing PostgreSQL connection...');
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL');

    console.log('[DB] Syncing Sequelize models...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database tables synced');

    // Create default admin user
    try {
      const adminExists = await User.findOne({ where: { email: 'admin@sahayog.com' } });
      if (!adminExists) {
        await User.create({
          name: 'Administrator',
          email: 'admin@sahayog.com',
          password: 'Admin@123',
          role: 'admin',
          isVerified: true,
        });
        console.log('✅ Admin user created: admin@sahayog.com / Admin@123');
      } else {
        console.log('✅ Admin user already exists');
      }
    } catch (adminError) {
      console.warn('[WARN] Could not create admin user:', adminError.message);
    }
  } catch (error) {
    console.error('[ERROR] Database initialization failed:', error.message);
    process.exit(1);
  }
};

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/payment', paymentRoutes);
// app.use('/api/admin', authMiddleware, adminRoutes);
// app.use('/api/user', userRoutes);
// app.use('/api', authMiddleware, notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// Start Server
const startServer = async () => {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📝 Test login: admin@sahayog.com / Admin@123`);
  });
};

startServer().catch((error) => {
  console.error('❌ Failed to start server:', error);
  process.exit(1);
});

-- Create an admin user for Sahayog Hospital Management System
-- Run this script in PostgreSQL to create the initial admin user

-- First, check if admin user already exists
SELECT 'Admin user exists' as status FROM users WHERE role = 'admin' LIMIT 1;

-- If the above returns nothing, run the following to create admin user:
-- Password: Admin@123 (hashed with bcrypt)
INSERT INTO users (name, email, password, role, is_verified, created_at, updated_at)
VALUES (
  'Administrator',
  'admin@sahayog.com',
  '$2a$10$SJzOHCLiF6GyZ6eZN/ZP1.9LrJ5n.LzQY8Zq.yL7y0.e8G8e8kKtC',
  'admin',
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT (email) DO NOTHING;

-- Verify admin user was created
SELECT id, name, email, role FROM users WHERE role = 'admin';

-- To update an existing user to admin role:
-- UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';

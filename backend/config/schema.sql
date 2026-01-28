-- =====================================================
-- SAHAYOG HOSPITAL MANAGEMENT SYSTEM - PostgreSQL Schema
-- =====================================================

-- Drop existing tables (if needed for fresh setup)
-- DROP TABLE IF EXISTS appointment_reminders CASCADE;
-- DROP TABLE IF EXISTS notifications CASCADE;
-- DROP TABLE IF EXISTS transactions CASCADE;
-- DROP TABLE IF EXISTS ratings CASCADE;
-- DROP TABLE IF EXISTS reports CASCADE;
-- DROP TABLE IF EXISTS ambulance_requests CASCADE;
-- DROP TABLE IF EXISTS cabin_bookings CASCADE;
-- DROP TABLE IF EXISTS appointments CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) DEFAULT 'patient' CHECK (role IN ('patient', 'doctor', 'admin')),
  is_verified BOOLEAN DEFAULT false,
  instagram VARCHAR(255),
  facebook VARCHAR(255),
  twitter VARCHAR(255),
  linkedin VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- 2. APPOINTMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  age INTEGER,
  address TEXT,
  contact VARCHAR(20),
  department VARCHAR(100),
  doctor VARCHAR(255),
  preferred_date DATE,
  preferred_time VARCHAR(20),
  notes TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  confirmed_date DATE,
  confirmed_time VARCHAR(20),
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_appointments_user_id ON appointments(user_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_preferred_date ON appointments(preferred_date);

-- =====================================================
-- 3. CABIN BOOKINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS cabin_bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  age INTEGER,
  contact VARCHAR(20),
  address TEXT,
  cabin_type VARCHAR(100) NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  number_of_attendants INTEGER,
  reason_for_stay TEXT,
  special_preferences TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed', 'cancelled')),
  approved_at TIMESTAMP,
  rejected_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cabin_bookings_user_id ON cabin_bookings(user_id);
CREATE INDEX idx_cabin_bookings_status ON cabin_bookings(status);
CREATE INDEX idx_cabin_bookings_check_in_date ON cabin_bookings(check_in_date);

-- =====================================================
-- 4. AMBULANCE REQUESTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS ambulance_requests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255),
  email VARCHAR(255),
  location TEXT NOT NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ambulance_requests_user_id ON ambulance_requests(user_id);
CREATE INDEX idx_ambulance_requests_status ON ambulance_requests(status);

-- =====================================================
-- 5. REPORTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  patient_name VARCHAR(255),
  department VARCHAR(100),
  test_type VARCHAR(100) DEFAULT 'General Checkup',
  findings TEXT,
  result VARCHAR(100) DEFAULT 'Normal',
  prescription TEXT,
  visit_date DATE,
  test_date DATE,
  doctor_name VARCHAR(255),
  notes TEXT,
  appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
  added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_appointment_id ON reports(appointment_id);

-- =====================================================
-- 6. TRANSACTIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(255),
  type VARCHAR(50) NOT NULL CHECK (type IN ('appointment', 'cabin', 'ambulance', 'report', 'consultation')),
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  related_id INTEGER,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'failed')),
  payment_method VARCHAR(50),
  reference_id VARCHAR(255),
  booking_details JSONB,
  approved_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);

-- =====================================================
-- 7. RATINGS/REVIEWS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_name VARCHAR(255),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ratings_user_id ON ratings(user_id);
CREATE INDEX idx_ratings_status ON ratings(status);

-- =====================================================
-- 8. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(100),
  title VARCHAR(255),
  message TEXT,
  related_id INTEGER,
  related_type VARCHAR(50),
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- =====================================================
-- 9. APPOINTMENT REMINDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS appointment_reminders (
  id SERIAL PRIMARY KEY,
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reminder_time TIMESTAMP NOT NULL,
  is_sent BOOLEAN DEFAULT false,
  reminder_type VARCHAR(50) DEFAULT 'email' CHECK (reminder_type IN ('email', 'sms', 'notification')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_appointment_reminders_user_id ON appointment_reminders(user_id);
CREATE INDEX idx_appointment_reminders_appointment_id ON appointment_reminders(appointment_id);
CREATE INDEX idx_appointment_reminders_is_sent ON appointment_reminders(is_sent);

-- =====================================================
-- SAMPLE DATA (Optional - Remove in production)
-- =====================================================

-- Insert sample admin user
INSERT INTO users (name, email, password, role, is_verified)
VALUES ('Admin User', 'admin@sahayog.com', '$2a$10$...(hashed_password)', 'admin', true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample doctor
INSERT INTO users (name, email, password, role, is_verified)
VALUES ('Dr. John Doe', 'doctor@sahayog.com', '$2a$10$...(hashed_password)', 'doctor', true)
ON CONFLICT (email) DO NOTHING;

-- Insert sample patient
INSERT INTO users (name, email, password, role, is_verified)
VALUES ('Patient User', 'patient@sahayog.com', '$2a$10$...(hashed_password)', 'patient', true)
ON CONFLICT (email) DO NOTHING;

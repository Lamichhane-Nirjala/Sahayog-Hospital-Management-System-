import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '!@#$%^&*Nirjala',
  database: process.env.DB_NAME || 'Sahayog',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle PostgreSQL client', err);
  process.exit(-1);
});

// Initialize database tables
export const initDatabase = async () => {
  const client = await pool.connect();
  try {
    console.log('📋 Creating database tables...');
    
    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'patient',
        is_verified BOOLEAN DEFAULT false,
        phone VARCHAR(20),
        instagram VARCHAR(255),
        facebook VARCHAR(255),
        twitter VARCHAR(255),
        linkedin VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Appointments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        full_name VARCHAR(255) NOT NULL,
        age INTEGER NOT NULL,
        address TEXT NOT NULL,
        contact VARCHAR(50) NOT NULL,
        department VARCHAR(100) DEFAULT 'General',
        doctor VARCHAR(255) DEFAULT 'Available Doctor',
        preferred_date DATE NOT NULL,
        preferred_time VARCHAR(50) DEFAULT '10:00 AM',
        notes TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        confirmed_date TIMESTAMP,
        confirmed_time TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Reports table
    await client.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        patient_name VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        test_type VARCHAR(100) DEFAULT 'General Checkup',
        findings TEXT NOT NULL,
        result VARCHAR(50) DEFAULT 'Normal',
        prescription TEXT,
        visit_date DATE NOT NULL,
        test_date DATE NOT NULL,
        doctor_name VARCHAR(255) DEFAULT 'Dr. Unknown',
        notes TEXT,
        appointment_id INTEGER REFERENCES appointments(id) ON DELETE SET NULL,
        added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ambulance requests table
    await client.query(`
      CREATE TABLE IF NOT EXISTS ambulance_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        location TEXT,
        notes TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_at TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Ratings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        user_name VARCHAR(255) NOT NULL,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        approved_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        user_name VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        description TEXT,
        related_id INTEGER,
        status VARCHAR(50) DEFAULT 'pending',
        approved_at TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Notifications table
    await client.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(100) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        related_id INTEGER,
        related_type VARCHAR(100),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Appointment Reminders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS appointment_reminders (
        id SERIAL PRIMARY KEY,
        appointment_id INTEGER REFERENCES appointments(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        reminder_time TIMESTAMP NOT NULL,
        is_sent BOOLEAN DEFAULT false,
        sent_at TIMESTAMP,
        reminder_type VARCHAR(50) DEFAULT 'email',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for better performance
    await client.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_ambulance_user_id ON ambulance_requests(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_reminders_appointment_id ON appointment_reminders(appointment_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON appointment_reminders(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_reminders_sent ON appointment_reminders(is_sent)');

    // Insert default admin user if not exists
    // Hash for password 'admin123' with bcrypt (cost 10)
    // This hash was generated using: bcrypt.hash('admin123', 10)
    const adminPasswordHash = '$2a$10$SJzOHCLiF6GyZ6eZN/ZP1.9LrJ5n.LzQY8Zq.yL7y0.e8G8e8kKtC';
    await client.query(`
      INSERT INTO users (name, email, password, role, is_verified, created_at, updated_at)
      SELECT 'Admin User', 'admin@sahayog.com', $1, 'admin', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@sahayog.com')
    `, [adminPasswordHash]);

    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Error creating database tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

export default pool;

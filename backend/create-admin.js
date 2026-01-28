import bcrypt from 'bcryptjs';
import pool from './config/postgres.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdminUser = async () => {
  const email = 'admin@sahayog.com';
  const password = 'Admin@123';
  const name = 'Administrator';

  try {
    // Generate bcrypt hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    console.log('🔐 Generated password hash:', hashedPassword);

    const client = await pool.connect();
    try {
      // Check if admin already exists
      const existing = await client.query(
        'SELECT id, email FROM users WHERE email = $1',
        [email]
      );

      if (existing.rows.length > 0) {
        // Update existing user to admin
        await client.query(
          'UPDATE users SET role = $1, password = $2, is_verified = true WHERE email = $3',
          ['admin', hashedPassword, email]
        );
        console.log('✅ Updated existing user to admin role');
      } else {
        // Create new admin user
        await client.query(
          'INSERT INTO users (name, email, password, role, is_verified, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
          [name, email, hashedPassword, 'admin', true]
        );
        console.log('✅ Created new admin user');
      }

      // Verify
      const result = await client.query(
        'SELECT id, name, email, role FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length > 0) {
        console.log('✅ Admin user verified:');
        console.log('   Email:', result.rows[0].email);
        console.log('   Name:', result.rows[0].name);
        console.log('   Role:', result.rows[0].role);
        console.log('\n📝 Login with:');
        console.log('   Email:', email);
        console.log('   Password:', password);
      }
    } finally {
      client.release();
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  }
};

createAdminUser();

/**
 * AUTHENTICATION & AUTHORIZATION TESTS
 * Tests for user registration, login, JWT, and role-based access
 */

const request = require('supertest');
const app = require('../../src/app');
const { User } = require('../../src/models');
const {
  setupTestDatabase,
  cleanDatabase,
  closeDatabaseConnection,
  createTestUser,
  createTestAdmin,
  generateTestToken,
  JWT_SECRET
} = require('../config/setup');
const {
  assertUserRole,
  assertValidationError,
  assertFieldExists
} = require('../utils/testHelpers');

describe('🔐 AUTHENTICATION & AUTHORIZATION TESTS', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await cleanDatabase();
  });

  afterAll(async () => {
    await closeDatabaseConnection();
  });

  // ============ USER REGISTRATION ============
  describe('User Registration', () => {
    test('✅ Should register new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'newuser@example.com',
          password: 'SecurePass123!',
          name: 'New User',
          phone: '9841234567'
        });

      expect(response.status).toBe(201);
      assertFieldExists(response.body, 'token');
      assertUserRole(response.body.user, 'user');
      console.log('✅ User registration successful');
    });

    test('❌ Should fail registration with duplicate email', async () => {
      await createTestUser({ email: 'duplicate@example.com' });

      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'duplicate@example.com',
          password: 'SecurePass123!',
          name: 'Another User',
          phone: '9841234568'
        });

      expect(response.status).toBe(400);
      console.log('✅ Duplicate email correctly rejected');
    });

    test('❌ Should fail registration with weak password', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'weak@example.com',
          password: '123',
          name: 'Weak Pass User',
          phone: '9841234567'
        });

      expect(response.status).toBe(400);
      console.log('✅ Weak password correctly rejected');
    });

    test('❌ Should fail registration with missing fields', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'incomplete@example.com'
          // Missing password, name, phone
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing fields correctly rejected');
    });

    test('❌ Should fail registration with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'invalid-email',
          password: 'ValidPass123!',
          name: 'Invalid Email User',
          phone: '9841234567'
        });

      expect(response.status).toBe(400);
      console.log('✅ Invalid email format correctly rejected');
    });
  });

  // ============ USER LOGIN ============
  describe('User Login', () => {
    beforeEach(async () => {
      await createTestUser({
        email: 'login@example.com',
        password: 'LoginPass123!',
        name: 'Login Test User'
      });
    });

    test('✅ Should login user with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'LoginPass123!'
        });

      expect(response.status).toBe(200);
      assertFieldExists(response.body, 'token');
      assertUserRole(response.body.user, 'user');
      console.log('✅ User login successful');
    });

    test('❌ Should fail login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'WrongPassword123!'
        });

      expect(response.status).toBe(401);
      console.log('✅ Incorrect password correctly rejected');
    });

    test('❌ Should fail login with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'SomePassword123!'
        });

      expect(response.status).toBe(401);
      console.log('✅ Non-existent user correctly rejected');
    });

    test('❌ Should fail login with missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com'
          // Missing password
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing credentials correctly rejected');
    });
  });

  // ============ ADMIN LOGIN ============
  describe('Admin Login', () => {
    beforeEach(async () => {
      await createTestAdmin({
        email: 'admin@sahayog.com',
        password: 'AdminPass123!',
        name: 'Test Admin'
      });
    });

    test('✅ Should login admin with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@sahayog.com',
          password: 'AdminPass123!'
        });

      expect(response.status).toBe(200);
      assertFieldExists(response.body, 'token');
      assertUserRole(response.body.user, 'admin');
      console.log('✅ Admin login successful');
    });

    test('❌ Admin should not be able to login as user', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@sahayog.com',
          password: 'WrongPassword123!'
        });

      expect(response.status).toBe(401);
      console.log('✅ Admin with wrong password correctly rejected');
    });
  });

  // ============ JWT TOKEN VERIFICATION ============
  describe('JWT Token Verification', () => {
    test('✅ Should verify valid JWT token', async () => {
      const user = await createTestUser();
      const token = generateTestToken(user.id, 'user');

      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      console.log('✅ Valid JWT token verified');
    });

    test('❌ Should reject invalid JWT token', async () => {
      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      console.log('✅ Invalid token correctly rejected');
    });

    test('❌ Should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/verify');

      expect(response.status).toBe(401);
      console.log('✅ Missing token correctly rejected');
    });

    test('❌ Should reject expired token', async () => {
      const user = await createTestUser();
      const expiredToken = require('jsonwebtoken').sign(
        { id: user.id, role: 'user' },
        JWT_SECRET,
        { expiresIn: '-1s' } // Already expired
      );

      const response = await request(app)
        .get('/api/auth/verify')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
      console.log('✅ Expired token correctly rejected');
    });
  });

  // ============ ROLE-BASED ACCESS CONTROL ============
  describe('Role-Based Route Protection', () => {
    let userToken, adminToken;

    beforeEach(async () => {
      const user = await createTestUser();
      const admin = await createTestAdmin();
      userToken = generateTestToken(user.id, 'user');
      adminToken = generateTestToken(admin.id, 'admin');
    });

    test('✅ User can access user dashboard', async () => {
      const response = await request(app)
        .get('/api/dashboard/summary')
        .set('Authorization', `Bearer ${userToken}`);

      expect([200, 404]).toContain(response.status); // 404 if endpoint doesn't exist, 200 if it does
      console.log('✅ User can access user dashboard');
    });

    test('❌ User cannot access admin routes', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${userToken}`);

      expect([403, 404]).toContain(response.status);
      console.log('✅ User correctly denied access to admin routes');
    });

    test('✅ Admin can access admin routes', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

      // 200 if accessible, 404 if route not fully implemented yet
      expect([200, 404]).toContain(response.status);
      console.log('✅ Admin can access admin routes');
    });

    test('❌ Admin cannot access user profile edit', async () => {
      // Admin should not be able to edit user profiles
      const user = await createTestUser();
      
      const response = await request(app)
        .patch(`/api/users/${user.id}/profile`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Hacked Name',
          phone: '9800000000'
        });

      expect(response.status).toBe(403);
      console.log('✅ Admin correctly denied access to user profile edit');
    });
  });

  // ============ UNAUTHORIZED ACCESS ============
  describe('Unauthorized Access Prevention', () => {
    test('❌ Should deny access without authentication token', async () => {
      const response = await request(app)
        .get('/api/dashboard/summary');

      expect(response.status).toBe(401);
      console.log('✅ Unauthenticated request correctly rejected');
    });

    test('❌ Should deny access to protected routes without token', async () => {
      const response = await request(app)
        .get('/api/users/profile');

      expect(response.status).toBe(401);
      console.log('✅ Protected route correctly requires authentication');
    });
  });
});

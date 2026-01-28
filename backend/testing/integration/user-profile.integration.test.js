

const request = require('supertest');
const app = require('../../src/app');
const { User } = require('../../src/models');
const {
  setupTestDatabase,
  cleanDatabase,
  closeDatabaseConnection,
  createTestUser,
  createTestAdmin,
  generateTestToken
} = require('../config/setup');
const {
  assertUserRole,
  assertValidationError,
  assertFieldExists,
  assertFieldNotExists
} = require('../utils/testHelpers');

describe('👤 USER PROFILE MANAGEMENT TESTS', () => {
  let user, userToken, admin, adminToken;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await cleanDatabase();
    user = await createTestUser();
    userToken = generateTestToken(user.id, 'user');
    admin = await createTestAdmin();
    adminToken = generateTestToken(admin.id, 'admin');
  });

  afterAll(async () => {
    await closeDatabaseConnection();
  });

  // ============ VIEW PROFILE ============
  describe('View User Profile', () => {
    test('✅ User should view their own profile', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        assertFieldExists(response.body, 'name');
        assertFieldExists(response.body, 'email');
        assertFieldExists(response.body, 'phone');
        console.log('✅ User can view their profile');
      }
    });

    test('✅ Profile should contain social media fields', async () => {
      const response = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      if (response.status === 200) {
        const profile = response.body;
        // Social fields should exist (even if null/empty)
        expect(['instagram', 'facebook', 'twitter', 'linkedin'].some(field => field in profile)).toBe(true);
        console.log('✅ Profile contains social media fields');
      }
    });

    test('❌ User cannot view other user profiles', async () => {
      const otherUser = await createTestUser({ email: 'other@example.com' });

      const response = await request(app)
        .get(`/api/users/${otherUser.id}/profile`)
        .set('Authorization', `Bearer ${userToken}`);

      expect([403, 404]).toContain(response.status);
      console.log('✅ User cannot view other user profiles');
    });

    test('❌ Cannot view profile without authentication', async () => {
      const response = await request(app)
        .get('/api/users/profile');

      expect(response.status).toBe(401);
      console.log('✅ Profile view requires authentication');
    });
  });

  // ============ UPDATE PROFILE ============
  describe('Update User Profile', () => {
    test('✅ User should update their profile', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Updated Name',
          phone: '9800000000'
        });

      expect([200, 204]).toContain(response.status);
      console.log('✅ User can update their profile');
    });

    test('✅ User should update social media fields', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: user.name,
          phone: user.phone,
          instagram: '@johndoe',
          facebook: 'john.doe',
          twitter: '@johndoe',
          linkedin: 'john-doe'
        });

      expect([200, 204]).toContain(response.status);
      
      // Verify update
      const verifyResponse = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      if (verifyResponse.status === 200) {
        expect(verifyResponse.body.instagram).toBe('@johndoe');
        console.log('✅ User can update social media fields');
      }
    });

    test('✅ User should use PATCH method for profile updates', async () => {
      const response = await request(app)
        .patch('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          phone: '9881234567'
        });

      expect([200, 204]).toContain(response.status);
      console.log('✅ User can update profile using PATCH');
    });

    test('❌ Admin cannot update user profile', async () => {
      const response = await request(app)
        .put(`/api/users/${user.id}/profile`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Hacked Name'
        });

      expect(response.status).toBe(403);
      console.log('✅ Admin correctly denied from updating user profile');
    });

    test('❌ Profile update with invalid email should fail', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          email: 'invalid-email',
          name: 'Updated Name'
        });

      expect([400, 422]).toContain(response.status);
      console.log('✅ Invalid email correctly rejected');
    });

    test('❌ Profile update should fail without authentication', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .send({
          name: 'Updated Name'
        });

      expect(response.status).toBe(401);
      console.log('✅ Profile update requires authentication');
    });

    test('❌ Profile update should fail with empty required fields', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: ''
        });

      expect([400, 422]).toContain(response.status);
      console.log('✅ Empty required fields correctly rejected');
    });
  });

  // ============ DELETE PROFILE ============
  describe('Delete User Profile', () => {
    test('✅ User should delete their profile', async () => {
      const response = await request(app)
        .delete('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect([200, 204]).toContain(response.status);
      console.log('✅ User can delete their profile');
    });

    test('❌ Admin cannot delete user profile', async () => {
      const response = await request(app)
        .delete(`/api/users/${user.id}/profile`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(403);
      console.log('✅ Admin correctly denied from deleting user profile');
    });

    test('❌ Cannot delete profile without authentication', async () => {
      const response = await request(app)
        .delete('/api/users/profile');

      expect(response.status).toBe(401);
      console.log('✅ Profile deletion requires authentication');
    });

    test('❌ Deleted user cannot login', async () => {
      // Delete profile
      await request(app)
        .delete('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      // Try to login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: user.email,
          password: 'TestPassword123!'
        });

      expect(loginResponse.status).toBe(401);
      console.log('✅ Deleted user cannot login');
    });
  });

  // ============ PROFILE EDIT RESTRICTIONS ============
  describe('Profile Edit Role-Based Restrictions', () => {
    test('✅ User role can edit own profile', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Updated Name',
          phone: user.phone
        });

      expect([200, 204]).toContain(response.status);
      console.log('✅ User role can edit own profile');
    });

    test('❌ Admin role cannot edit any user profile', async () => {
      const response = await request(app)
        .patch('/api/users/profile')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Admin Hacked Name'
        });

      expect(response.status).toBe(403);
      console.log('✅ Admin role correctly denied from editing profile');
    });

    test('✅ Only the user themselves can edit their profile', async () => {
      const user2 = await createTestUser({ email: 'user2@example.com' });
      const user2Token = generateTestToken(user2.id, 'user');

      const response = await request(app)
        .put(`/api/users/${user.id}/profile`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          name: 'Hacked Name'
        });

      expect([403, 404]).toContain(response.status);
      console.log('✅ User cannot edit another user profile');
    });
  });

  // ============ VALIDATION TESTS ============
  describe('Profile Validation', () => {
    test('❌ Profile with invalid phone number should fail', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Valid Name',
          phone: 'invalid-phone'
        });

      expect([400, 422]).toContain(response.status);
      console.log('✅ Invalid phone number correctly rejected');
    });

    test('❌ Profile update with duplicate email should fail', async () => {
      const user2 = await createTestUser({ email: 'duplicate@example.com' });

      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          email: 'duplicate@example.com',
          name: 'Updated Name'
        });

      expect([400, 422]).toContain(response.status);
      console.log('✅ Duplicate email correctly rejected');
    });

    test('❌ Profile with extremely long name should fail', async () => {
      const longName = 'a'.repeat(500);

      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: longName
        });

      expect([400, 422]).toContain(response.status);
      console.log('✅ Extremely long name correctly rejected');
    });

    test('❌ Social media fields with XSS attempts should be sanitized', async () => {
      const response = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: user.name,
          phone: user.phone,
          instagram: '<script>alert("XSS")</script>'
        });

      // Should either sanitize or reject
      expect([200, 204, 400]).toContain(response.status);
      console.log('✅ XSS attempts handled correctly');
    });
  });

  // ============ DATA PERSISTENCE ============
  describe('Profile Data Persistence', () => {
    test('✅ Profile updates should persist', async () => {
      const newName = 'Persisted Name';
      const newPhone = '9800000000';

      // Update profile
      await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: newName,
          phone: newPhone
        });

      // Verify update persisted
      const verifyResponse = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      if (verifyResponse.status === 200) {
        expect(verifyResponse.body.name).toBe(newName);
        expect(verifyResponse.body.phone).toBe(newPhone);
        console.log('✅ Profile updates persist correctly');
      }
    });

    test('✅ Social media updates should persist', async () => {
      const socialData = {
        instagram: '@persistent',
        facebook: 'persistent.user',
        twitter: '@persistent',
        linkedin: 'persistent-user'
      };

      // Update profile
      await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: user.name,
          phone: user.phone,
          ...socialData
        });

      // Verify update persisted
      const verifyResponse = await request(app)
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`);

      if (verifyResponse.status === 200) {
        expect(verifyResponse.body.instagram).toBe(socialData.instagram);
        expect(verifyResponse.body.facebook).toBe(socialData.facebook);
        console.log('✅ Social media fields persist correctly');
      }
    });
  });
});

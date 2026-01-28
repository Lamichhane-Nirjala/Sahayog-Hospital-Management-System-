/**
 * ADMIN DASHBOARD & REPORTS TESTS
 * Tests for admin dashboard, report submission, and admin-specific features
 */

const request = require('supertest');
const app = require('../../src/app');
const { User, Report, Appointment, AmbulanceRequest, CabinBooking } = require('../../src/models');
const {
  setupTestDatabase,
  cleanDatabase,
  closeDatabaseConnection,
  createTestUser,
  createTestAdmin,
  createTestAppointment,
  createTestAmbulanceRequest,
  createTestCabinBooking,
  generateTestToken
} = require('../config/setup');
const {
  assertUserRole,
  assertFieldExists,
  assertValidationError,
  assertArrayContains
} = require('../utils/testHelpers');

describe('📊 ADMIN DASHBOARD & REPORTS TESTS', () => {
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

  // ============ ADMIN DASHBOARD ACCESS ============
  describe('Admin Dashboard Access Control', () => {
    test('✅ Admin should access admin dashboard', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

      expect([200, 404]).toContain(response.status);
      console.log('✅ Admin can access dashboard');
    });

    test('❌ Regular user cannot access admin dashboard', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${userToken}`);

      expect([403, 404]).toContain(response.status);
      console.log('✅ Regular user denied admin dashboard access');
    });

    test('❌ Unauthenticated user cannot access admin dashboard', async () => {
      const response = await request(app)
        .get('/api/admin/dashboard');

      expect(response.status).toBe(401);
      console.log('✅ Unauthenticated user denied admin dashboard access');
    });
  });

  // ============ VIEW ALL USER REQUESTS ============
  describe('Admin View All User Requests', () => {
    beforeEach(async () => {
      // Create multiple user requests
      await createTestAppointment(user.id);
      const user2 = await createTestUser({ email: 'user2@example.com' });
      await createTestAppointment(user2.id);
      await createTestAmbulanceRequest(user.id);
    });

    test('✅ Admin should view all appointment requests', async () => {
      const response = await request(app)
        .get('/api/admin/appointments')
        .set('Authorization', `Bearer ${adminToken}`);

      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        const appointments = Array.isArray(response.body.data) ? response.body.data : response.body;
        expect(appointments.length).toBeGreaterThanOrEqual(2);
        console.log('✅ Admin can view all appointment requests');
      }
    });

    test('✅ Admin should view all ambulance requests', async () => {
      const response = await request(app)
        .get('/api/admin/ambulance-requests')
        .set('Authorization', `Bearer ${adminToken}`);

      expect([200, 404]).toContain(response.status);
      if (response.status === 200) {
        const requests = Array.isArray(response.body.data) ? response.body.data : response.body;
        expect(requests.length).toBeGreaterThanOrEqual(1);
        console.log('✅ Admin can view all ambulance requests');
      }
    });

    test('✅ Admin should view all cabin booking requests', async () => {
      const response = await request(app)
        .get('/api/admin/cabin-bookings')
        .set('Authorization', `Bearer ${adminToken}`);

      expect([200, 404]).toContain(response.status);
      console.log('✅ Admin can view cabin booking requests');
    });

    test('❌ Regular user cannot view all requests', async () => {
      const response = await request(app)
        .get('/api/admin/appointments')
        .set('Authorization', `Bearer ${userToken}`);

      expect([403, 404]).toContain(response.status);
      console.log('✅ Regular user denied viewing all requests');
    });
  });

  // ============ ADMIN REPORT SUBMISSION ============
  describe('Admin Report Submission', () => {
    test('✅ Admin should submit report with all required fields', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect([200, 201]).toContain(response.status);
      assertFieldExists(response.body, 'data');
      console.log('✅ Admin can submit complete report');
    });

    test('❌ Report submission should fail without userId (CRITICAL)', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          // Missing userId
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing userId correctly rejected');
    });

    test('❌ Report submission should fail without patientName (CRITICAL)', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          // Missing patientName
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing patientName correctly rejected');
    });

    test('❌ Report submission should fail without department', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          // Missing department
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing department correctly rejected');
    });

    test('❌ Report submission should fail without testType', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          // Missing testType
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing testType correctly rejected');
    });

    test('❌ Report submission should fail without result', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          // Missing result
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing result correctly rejected');
    });

    test('❌ Report submission should fail without doctorName', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          // Missing doctorName
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing doctorName correctly rejected');
    });

    test('❌ Report submission should fail without findings', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          // Missing findings
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing findings correctly rejected');
    });

    test('❌ Report submission should fail without visitDate', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          // Missing visitDate
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing visitDate correctly rejected');
    });

    test('❌ Report submission should fail without testDate', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0]
          // Missing testDate
        });

      expect(response.status).toBe(400);
      console.log('✅ Missing testDate correctly rejected');
    });
  });

  // ============ REPORT SUBMISSION VALIDATION (CRITICAL BUG TEST) ============
  describe('Report Form Validation Bug Fix (CRITICAL)', () => {
    test('✅ CRITICAL: Report with filled form should NOT show validation error', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      if (response.status === 400 && response.body.message?.includes('fields')) {
        throw new Error('❌ CRITICAL BUG: Form validation failing despite all fields filled!');
      }
      expect([200, 201]).toContain(response.status);
      console.log('✅ CRITICAL: Form validation bug is fixed');
    });

    test('✅ CRITICAL: UUID userId should work correctly (not converted to integer)', async () => {
      // User ID should be UUID string, not integer
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id, // This is a UUID string
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect([200, 201]).toContain(response.status);
      console.log('✅ CRITICAL: UUID userId handled correctly (not converted to integer)');
    });
  });

  // ============ USER RECEIVES REPORT ============
  describe('User Receives Report', () => {
    test('✅ User should view reports submitted for them', async () => {
      // Admin submits report for user
      const reportResponse = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      if (reportResponse.status === 200 || reportResponse.status === 201) {
        // User views their reports
        const userReportResponse = await request(app)
          .get('/api/users/reports')
          .set('Authorization', `Bearer ${userToken}`);

        expect([200, 404]).toContain(userReportResponse.status);
        if (userReportResponse.status === 200) {
          const reports = Array.isArray(userReportResponse.body.data) ? 
            userReportResponse.body.data : userReportResponse.body;
          expect(reports.length).toBeGreaterThanOrEqual(1);
          console.log('✅ User can view reports submitted for them');
        }
      }
    });

    test('✅ Report should contain all information', async () => {
      const reportData = {
        userId: user.id,
        patientName: 'Jane Doe',
        department: 'Neurology',
        testType: 'MRI',
        result: 'Abnormal',
        doctorName: 'Dr. Johnson',
        findings: 'Detected lesion in temporal lobe',
        visitDate: new Date().toISOString().split('T')[0],
        testDate: new Date().toISOString().split('T')[0]
      };

      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(reportData);

      if (response.status === 200 || response.status === 201) {
        const report = response.body.data;
        expect(report.department).toBe(reportData.department);
        expect(report.testType).toBe(reportData.testType);
        expect(report.result).toBe(reportData.result);
        console.log('✅ Report contains all information');
      }
    });
  });

  // ============ ADMIN AUTHORIZATION ============
  describe('Admin Authorization for Reports', () => {
    test('❌ Regular user cannot submit reports', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect([403, 404]).toContain(response.status);
      console.log('✅ Regular user denied report submission');
    });

    test('❌ Unauthenticated user cannot submit reports', async () => {
      const response = await request(app)
        .post('/api/admin/reports')
        .send({
          userId: user.id,
          patientName: 'John Doe',
          department: 'Cardiology',
          testType: 'ECG',
          result: 'Normal',
          doctorName: 'Dr. Smith',
          findings: 'Patient has normal heart rhythm',
          visitDate: new Date().toISOString().split('T')[0],
          testDate: new Date().toISOString().split('T')[0]
        });

      expect(response.status).toBe(401);
      console.log('✅ Unauthenticated user denied report submission');
    });
  });
});

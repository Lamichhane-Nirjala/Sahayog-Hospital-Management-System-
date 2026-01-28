import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let userId = '';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

async function testLogin() {
  console.log('\n=== Testing Login ===');
  try {
    const response = await api.post('/auth/login', {
      email: 'admin@sahayog.com',
      password: 'Admin@123',
    });
    console.log('✅ Login Success:', response.data.message);
    authToken = response.data.token;
    userId = response.data.user.id;
    return true;
  } catch (error) {
    console.error('❌ Login Error:', error.response?.data || error.message);
    return false;
  }
}

async function testDashboardData() {
  console.log('\n=== Testing Dashboard Data ===');
  try {
    const response = await api.get('/dashboard/data', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    console.log('✅ Dashboard Data:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Dashboard Error:', error.response?.data || error.message);
    return false;
  }
}

async function testAmbulanceRequest() {
  console.log('\n=== Testing Ambulance Request ===');
  try {
    const response = await api.post(
      '/dashboard/ambulance-request',
      {
        fullName: 'Test User',
        contact: '9876543210',
        pickupLocation: 'Test Location 1',
        dropLocation: 'Test Location 2',
        reason: 'Emergency',
        ambulanceType: 'Basic',
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    console.log('✅ Ambulance Request:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Ambulance Request Error:', error.response?.data || error.message);
    return false;
  }
}

async function testSubmitRating() {
  console.log('\n=== Testing Submit Rating ===');
  try {
    const response = await api.post(
      '/dashboard/submit-rating',
      {
        userName: 'Test User',
        rating: 5,
        comment: 'Great service',
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    console.log('✅ Submit Rating:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Submit Rating Error:', error.response?.data || error.message);
    return false;
  }
}

async function testGetApprovedRatings() {
  console.log('\n=== Testing Get Approved Ratings ===');
  try {
    const response = await api.get('/dashboard/approved-ratings', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    console.log('✅ Approved Ratings:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Approved Ratings Error:', error.response?.data || error.message);
    return false;
  }
}

async function testGetAmbulanceRequests() {
  console.log('\n=== Testing Get Ambulance Requests ===');
  try {
    const response = await api.get('/dashboard/ambulance-requests', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    console.log('✅ Ambulance Requests:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Ambulance Requests Error:', error.response?.data || error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🧪 Starting API Tests...');
  
  const loginSuccess = await testLogin();
  if (!loginSuccess) {
    console.log('\n❌ Login failed. Cannot continue with other tests.');
    process.exit(1);
  }

  await testDashboardData();
  await testAmbulanceRequest();
  await testSubmitRating();
  await testGetApprovedRatings();
  await testGetAmbulanceRequests();

  console.log('\n✅ All tests completed!');
  process.exit(0);
}

runAllTests().catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});

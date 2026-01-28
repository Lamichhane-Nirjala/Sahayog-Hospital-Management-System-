import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const normalizeIds = (data) => {
  if (!data) return data;
  if (Array.isArray(data)) {
    return data.map(item => normalizeIds(item));
  }
  if (typeof data === 'object') {
    const obj = { ...data };
    if (obj.id && !obj._id) obj._id = obj.id;
    if (obj._id && !obj.id) obj.id = obj._id;
    Object.keys(obj).forEach(key => {
      if (obj[key] && typeof obj[key] === 'object' && key !== 'password' && key !== 'token') {
        obj[key] = normalizeIds(obj[key]);
      }
    });
    return obj;
  }
  return data;
};

api.interceptors.response.use(
  (response) => {
    if (response.data) {
      response.data = normalizeIds(response.data);
      if (response.data.data) {
        response.data.data = normalizeIds(response.data.data);
      }
    }
    return response;
  },
  (error) => Promise.reject(error)
);

// Simulate frontend signup flow
async function testSignupFlow() {
  console.log('\n========== 🟢 SIGNUP FLOW TEST ==========\n');
  
  try {
    // Simulate frontend sending data
    const signupPayload = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: `jane_${Date.now()}@example.com`,
      password: 'JanePass@123',
    };
    
    console.log('📤 Sending signup request:');
    console.log(JSON.stringify(signupPayload, null, 2));
    
    const response = await api.post('/auth/register', signupPayload);
    
    console.log('\n✅ Signup successful!');
    console.log('Status:', response.status);
    console.log('\n📥 Backend response:');
    console.log(JSON.stringify(response.data, null, 2));
    
    // Verify structure that frontend expects
    console.log('\n🔍 Frontend expects:');
    console.log('- response.data.data.token:', !!response.data.data.token ? '✅ EXISTS' : '❌ MISSING');
    console.log('- response.data.data.firstName:', response.data.data.firstName);
    console.log('- response.data.data.email:', response.data.data.email);
    console.log('- response.data.data.role:', response.data.data.role);
    
    return response.data.data;
  } catch (error) {
    console.log('❌ Signup failed!');
    console.log('Status:', error.response?.status);
    console.log('Error:', error.response?.data?.message || error.message);
    throw error;
  }
}

// Simulate frontend login flow
async function testLoginFlow() {
  console.log('\n========== 🔵 LOGIN FLOW TEST ==========\n');
  
  try {
    const loginPayload = {
      email: 'admin@sahayog.com',
      password: 'Admin@123',
    };
    
    console.log('📤 Sending login request:');
    console.log(JSON.stringify(loginPayload, null, 2));
    
    const response = await api.post('/auth/login', loginPayload);
    
    console.log('\n✅ Login successful!');
    console.log('Status:', response.status);
    console.log('\n📥 Backend response:');
    console.log(JSON.stringify(response.data, null, 2));
    
    // Verify structure that frontend expects
    console.log('\n🔍 Frontend expects:');
    console.log('- response.data.data.token:', !!response.data.data.token ? '✅ EXISTS' : '❌ MISSING');
    console.log('- response.data.data.role:', response.data.data.role);
    console.log('- response.data.data.email:', response.data.data.email);
    
    // Check what localStorage would contain
    console.log('\n💾 Frontend would save to localStorage:');
    console.log('- token:', response.data.data.token.substring(0, 20) + '...');
    console.log('- user:', JSON.stringify({
      id: response.data.data.id,
      firstName: response.data.data.firstName,
      email: response.data.data.email,
      role: response.data.data.role,
    }, null, 2));
    
    return response.data.data;
  } catch (error) {
    console.log('❌ Login failed!');
    console.log('Status:', error.response?.status);
    console.log('Error:', error.response?.data?.message || error.message);
    throw error;
  }
}

// Run tests
(async () => {
  try {
    await testSignupFlow();
    await testLoginFlow();
    console.log('\n========== ✅ ALL TESTS PASSED! ==========\n');
  } catch (error) {
    console.log('\n========== ❌ TEST FAILED ==========\n');
    process.exit(1);
  }
})();

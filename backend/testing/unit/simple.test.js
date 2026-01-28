const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  validateStatus: () => true
});

async function test() {
  console.log('Testing signup...');
  
  const testEmail = `test${Date.now()}@example.com`;
  
  const res = await api.post('/auth/register', {
    name: 'Test User',
    email: testEmail,
    password: 'Password123'
  });
  
  console.log('Status:', res.status);
  console.log('Response:', JSON.stringify(res.data, null, 2));
  
  if (res.status === 201) {
    console.log('\n✅ Signup successful!');
    console.log('Token:', res.data.token ? 'Received' : 'Missing');
    console.log('User:', res.data.user);
    
    // Test login
    console.log('\n\nTesting login...');
    const loginRes = await api.post('/auth/login', {
      email: testEmail,
      password: 'Password123'
    });
    
    console.log('Status:', loginRes.status);
    if (loginRes.status === 200) {
      console.log('✅ Login successful!');
      console.log('User:', loginRes.data.user);
      
      const token = loginRes.data.token;
      
      // Test protected route
      console.log('\n\nTesting protected route (Get Profile)...');
      const profileRes = await api.get('/users/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      console.log('Status:', profileRes.status);
      if (profileRes.status === 200) {
        console.log('✅ Profile retrieved!');
        console.log('User:', profileRes.data.data);
      } else {
        console.log('❌ Error:', profileRes.data);
      }
    } else {
      console.log('❌ Login failed:', loginRes.data);
    }
  } else {
    console.log('❌ Signup failed');
    console.log('Error:', res.data);
  }
}

test().catch(err => {
  console.error('Test error:', err.message);
  process.exit(1);
});

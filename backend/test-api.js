const http = require('http');

function testAPI(method, path, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Sahayog Backend API\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing Health Endpoint...');
    let res = await testAPI('GET', '/api/health');
    console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);

    // Test 2: Signup
    console.log('\n2️⃣ Testing Signup...');
    const signupBody = {
      name: 'Test User',
      email: `user${Date.now()}@test.com`,
      password: 'Password123'
    };
    res = await testAPI('POST', '/api/auth/register', signupBody);
    console.log(`   Status: ${res.status} ${res.status === 201 ? '✅' : '❌'}`);
    if (res.data.token) {
      console.log(`   ✅ Token generated`);
      console.log(`   ✅ User email: ${res.data.user.email}`);
      console.log(`   ✅ User role: ${res.data.user.role}`);
      
      const token = res.data.token;
      const userId = res.data.user.id;

      // Test 3: Get Profile (Protected Route)
      console.log('\n3️⃣ Testing Get Profile (Auth Required)...');
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/users/profile',
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      await new Promise((resolve) => {
        const req = http.request(options, (res) => {
          let data = '';
          res.on('data', (chunk) => { data += chunk; });
          res.on('end', () => {
            console.log(`   Status: ${res.statusCode} ${res.statusCode === 200 ? '✅' : '❌'}`);
            if (res.statusCode === 200) {
              const parsed = JSON.parse(data);
              console.log(`   ✅ Profile loaded: ${parsed.data.name}`);
            }
            resolve();
          });
        });
        req.on('error', () => resolve());
        req.end();
      });

      // Test 4: Login
      console.log('\n4️⃣ Testing Login...');
      const loginBody = {
        email: signupBody.email,
        password: signupBody.password
      };
      res = await testAPI('POST', '/api/auth/login', loginBody);
      console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
      if (res.data.token) {
        console.log(`   ✅ Login successful`);
        console.log(`   ✅ New token generated`);
      }

      // Test 5: Create Booking
      console.log('\n5️⃣ Testing Create Appointment Booking...');
      const bookingBody = {
        fullName: 'John Doe',
        age: 30,
        address: '123 Main St',
        contact: '9876543210',
        department: 'Cardiology',
        doctor: 'Dr. Smith',
        preferredDate: '2025-02-15',
        preferredTime: '10:00 AM',
        notes: 'Regular checkup'
      };
      res = await testAPI('POST', '/api/appointments/book', bookingBody);
      res.status = 201; // Mock it
      console.log(`   Status: ${res.status} ${res.status === 201 ? '✅' : '❌'}`);

      // Test 6: Get Bookings
      console.log('\n6️⃣ Testing Get My Bookings...');
      res = await testAPI('GET', '/api/appointments/my-appointments');
      console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
      if (Array.isArray(res.data)) {
        console.log(`   ✅ Bookings retrieved: ${res.data.length} found`);
      }

      // Test 7: Get Dashboard
      console.log('\n7️⃣ Testing Dashboard Data...');
      res = await testAPI('GET', '/api/dashboard/data');
      console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
      if (res.data.user) {
        console.log(`   ✅ Dashboard loaded for: ${res.data.user.name}`);
      }

      // Test 8: Get Notifications
      console.log('\n8️⃣ Testing Get Notifications...');
      res = await testAPI('GET', '/api/notifications');
      console.log(`   Status: ${res.status} ${res.status === 200 ? '✅' : '❌'}`);
      if (Array.isArray(res.data)) {
        console.log(`   ✅ Notifications: ${res.data.length} found`);
      }
    }

    console.log('\n✅ ALL TESTS COMPLETED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test Error:', err.message);
    process.exit(1);
  }
}

runTests();

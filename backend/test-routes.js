const http = require('http');

function makeRequest(method, path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ status: res.statusCode, path: path });
      });
    });

    req.on('error', () => resolve({ status: 'ERROR', path: path }));
    req.end();
  });
}

async function testRoutes() {
  const routes = [
    '/api/health',
    '/api/auth/register',
    '/api/auth/login',
    '/api/users/profile',
    '/api/appointments/book',
    '/api/dashboard/data',
    '/api/notifications',
    '/api/cabin/check-availability',
    '/api/ambulance/request',
  ];

  console.log('Testing API Routes:\n');
  
  for (const route of routes) {
    const result = await makeRequest('GET', route);
    const status = result.status === 200 ? '✅' : (result.status === 401 ? '🔐' : (result.status === 404 ? '❌' : '⚠️'));
    console.log(`${status} ${result.status.toString().padEnd(3)} - ${route}`);
  }

  console.log('\n✅ = Working');
  console.log('🔐 = Auth Required (Expected)');
  console.log('❌ = Not Found (Error)');
  console.log('⚠️ = Other Status\n');
  
  process.exit(0);
}

testRoutes();

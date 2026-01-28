import http from 'http'

// Test signup
const testSignup = () => {
  const postData = JSON.stringify({
    firstName: 'Test',
    lastName: 'User',
    email: 'testuser@sahayog.com',
    password: 'TestUser@123',
    phone: '9999999999'
  })

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': postData.length
    }
  }

  const req = http.request(options, (res) => {
    let data = ''

    res.on('data', (chunk) => {
      data += chunk
    })

    res.on('end', () => {
      console.log('\n=== SIGNUP TEST ===')
      console.log('Status:', res.statusCode)
      try {
        const response = JSON.parse(data)
        console.log('Response:', JSON.stringify(response, null, 2))
      } catch (e) {
        console.log('Response:', data)
      }
    })
  })

  req.on('error', (e) => {
    console.error('Request error:', e.message)
  })

  req.write(postData)
  req.end()
}

// Test login
const testLogin = () => {
  const postData = JSON.stringify({
    email: 'user@sahayog.com',
    password: 'User@123'
  })

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': postData.length
    }
  }

  const req = http.request(options, (res) => {
    let data = ''

    res.on('data', (chunk) => {
      data += chunk
    })

    res.on('end', () => {
      console.log('\n=== USER LOGIN TEST ===')
      console.log('Status:', res.statusCode)
      try {
        const response = JSON.parse(data)
        if (response.success) {
          console.log('✓ Login Successful')
          console.log('User:', response.data.firstName, response.data.lastName)
          console.log('Email:', response.data.email)
          console.log('Role:', response.data.role)
          console.log('Token received: Yes')
        } else {
          console.log('✗ Login Failed:', response.message)
        }
      } catch (e) {
        console.log('Response:', data)
      }
    })
  })

  req.on('error', (e) => {
    console.error('Request error:', e.message)
  })

  req.write(postData)
  req.end()
}

console.log('Testing Authentication...\n')
testSignup()
setTimeout(() => testLogin(), 1000)

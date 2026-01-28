# 🧪 Complete Testing Guide - Sahayog Backend

## 📊 Test Accounts (Created by Seeder)

```
Admin Account:
  Email: admin@sahayog.com
  Password: Admin@123
  Role: admin

Doctor Account:
  Email: doctor@sahayog.com
  Password: Doctor@123
  Role: doctor

Regular User Account:
  Email: user@sahayog.com
  Password: User@123
  Role: user
```

---

## 🚀 Step 1: Start the Server

### Terminal 1 - Database Seeding
```bash
cd backend
npm install
npm run seed
```

Expected output:
```
✓ Admin user created
✓ Test user created
✓ Departments created
✓ Test doctor created
✓ Test ambulances created
✓ Test cabins created
✓ Database seeding completed successfully!
```

### Terminal 2 - Start Server
```bash
cd backend
npm start
```

Expected output:
```
✓ Server is running on port 5000
✓ Environment: development
✓ Database: Sahayog
✓ API URL: http://localhost:5000
```

---

## 🧪 Test 1: Admin Login

### Request
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sahayog.com",
    "password": "Admin@123"
  }'
```

### Expected Response (✅ Success)
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@sahayog.com",
    "role": "admin",
    "profileImage": null,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImVtYWlsIjoiYWRtaW5Ac2FoYXlvZy5jb20iLCJyb2xlIjoiYWRtaW4iLCJmaXJzdE5hbWUiOiJBZG1pbiIsImxhc3ROYW1lIjoiVXNlciIsImlhdCI6MTcwNTAwMDAwMCwiZXhwIjoxNzA1NjA0ODAwfQ.9cK7hZ2pLmQvR3sT5xJ1uY4vF8gH2iK9lN3qO5rP6wS"
  }
}
```

**Copy the token** - you'll use it for admin routes!

---

## 🧪 Test 2: Doctor Login

### Request
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@sahayog.com",
    "password": "Doctor@123"
  }'
```

### Expected Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "firstName": "Dr.",
    "lastName": "Smith",
    "email": "doctor@sahayog.com",
    "role": "doctor",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🧪 Test 3: Regular User Login

### Request
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@sahayog.com",
    "password": "User@123"
  }'
```

### Expected Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440002",
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@sahayog.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🧪 Test 4: Register New User

### Request
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Sarah",
    "lastName": "Johnson",
    "email": "sarah.johnson@example.com",
    "password": "SecurePass123",
    "phone": "9876543210",
    "gender": "Female",
    "dateOfBirth": "1995-05-15"
  }'
```

### Expected Response (✅ Success)
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440003",
    "firstName": "Sarah",
    "lastName": "Johnson",
    "email": "sarah.johnson@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🧪 Test 5: Register with Invalid Password

### Request (❌ Password too weak)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "pass123"
  }'
```

### Expected Response (❌ Validation Error)
```json
{
  "success": false,
  "message": "Password must be at least 8 characters with uppercase, lowercase, and number"
}
```

**Valid passwords:**
- `SecurePass123` ✅
- `Admin@123` ✅
- `Doctor2024!` ✅

**Invalid passwords:**
- `pass123` ❌ (no uppercase)
- `PASS123` ❌ (no lowercase)
- `Password` ❌ (no number)
- `Pass1` ❌ (too short)

---

## 🧪 Test 6: Admin Dashboard Access (Protected Route)

### Step A: Login and get token
```bash
ADMIN_TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sahayog.com",
    "password": "Admin@123"
  }' | jq -r '.data.token')

echo "Token: $ADMIN_TOKEN"
```

### Step B: Access protected admin route
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Expected Response (✅ Success)
```json
{
  "success": true,
  "message": "Dashboard stats retrieved successfully",
  "data": {
    "totalUsers": 3,
    "totalAppointments": 0,
    "totalAmbulanceRequests": 0,
    "totalCabinRequests": 0,
    "revenueToday": 0,
    "pendingAppointments": 0,
    "activeUsers": 3
  }
}
```

---

## 🧪 Test 7: User Trying to Access Admin Route (Authorization Fail)

### Request (User token accessing admin route)
```bash
USER_TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@sahayog.com",
    "password": "User@123"
  }' | jq -r '.data.token')

curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer $USER_TOKEN"
```

### Expected Response (❌ Forbidden)
```json
{
  "success": false,
  "message": "Access denied. Admin privileges required."
}
```

---

## 🧪 Test 8: Access Protected Route Without Token (Authentication Fail)

### Request (No token)
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats
```

### Expected Response (❌ Unauthorized)
```json
{
  "success": false,
  "message": "No token provided. Please login first."
}
```

---

## 🧪 Test 9: Access Protected Route with Invalid Token

### Request (Fake token)
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer invalid.fake.token"
```

### Expected Response (❌ Unauthorized)
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

---

## 🧪 Test 10: Duplicate Email Registration

### Request (Email already exists)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Another",
    "lastName": "Admin",
    "email": "admin@sahayog.com",
    "password": "NewPass123"
  }'
```

### Expected Response (❌ Conflict)
```json
{
  "success": false,
  "message": "Email already registered"
}
```

---

## 🧪 Test 11: Get All Users (Admin Only)

### Request
```bash
curl -X GET http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

### Expected Response (✅ Success)
```json
{
  "success": true,
  "message": "All users retrieved successfully",
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "firstName": "Admin",
      "lastName": "User",
      "email": "admin@sahayog.com",
      "role": "admin",
      "isActive": true,
      "phone": "9999999999"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "firstName": "Dr.",
      "lastName": "Smith",
      "email": "doctor@sahayog.com",
      "role": "doctor",
      "isActive": true
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "firstName": "John",
      "lastName": "Doe",
      "email": "user@sahayog.com",
      "role": "user",
      "isActive": true
    }
  ]
}
```

---

## 🧪 Test 12: Test All API Endpoints

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Departments
```bash
curl http://localhost:5000/api/departments
```

### Doctors (Get all doctors)
```bash
curl http://localhost:5000/api/doctors
```

### Ambulances (Get all ambulances)
```bash
curl http://localhost:5000/api/ambulances
```

### Cabins (Get all cabins)
```bash
curl http://localhost:5000/api/cabins
```

---

## 📱 Using Postman (Recommended)

### Setup Postman Collection

1. **Create new collection**: "Sahayog Backend"
2. **Add variable**: `token` = (empty)
3. **Add variable**: `base_url` = `http://localhost:5000`

### Request 1: Login
```
POST {{base_url}}/api/auth/login
Body (JSON):
{
  "email": "admin@sahayog.com",
  "password": "Admin@123"
}

Tests (Copy paste in Postman):
var jsonData = pm.response.json();
pm.environment.set("token", jsonData.data.token);
```

### Request 2: Get Dashboard Stats
```
GET {{base_url}}/api/admin/dashboard/stats
Headers:
Authorization: Bearer {{token}}
```

### Request 3: Get All Users
```
GET {{base_url}}/api/admin/users
Headers:
Authorization: Bearer {{token}}
```

---

## ✅ Complete Test Checklist

- [ ] **Database seeding** - `npm run seed` runs successfully
- [ ] **Server startup** - `npm start` listens on port 5000
- [ ] **Admin login** - Returns token with role='admin'
- [ ] **Doctor login** - Returns token with role='doctor'
- [ ] **User login** - Returns token with role='user'
- [ ] **New user registration** - Creates account and returns token
- [ ] **Invalid password** - Rejects weak passwords
- [ ] **Duplicate email** - Prevents registration with existing email
- [ ] **Admin dashboard access** - Works with admin token
- [ ] **User accessing admin route** - Returns 403 Forbidden
- [ ] **Missing token** - Returns 401 Unauthorized
- [ ] **Invalid token** - Returns 401 Invalid
- [ ] **Get all users** - Returns list of 3+ users
- [ ] **Get departments** - Returns 6 departments
- [ ] **Get doctors** - Returns doctor list
- [ ] **Get ambulances** - Returns 3 ambulances
- [ ] **Get cabins** - Returns 4 cabins

---

## 🐛 Troubleshooting Tests

### Problem: "Database connection failed"
```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Create database if needed
createdb Sahayog
```

### Problem: "Admin user not found"
```bash
# Manually check database
psql -U postgres -d Sahayog -c "SELECT * FROM \"Users\";"

# Re-run seeder
npm run seed
```

### Problem: "Invalid token" after login
```bash
# Verify JWT_SECRET in .env matches config.js
cat .env | grep JWT_SECRET
cat config/config.js | grep jwtSecret
```

### Problem: Tests fail intermittently
```bash
# Ensure server is fully started before running tests
sleep 2 && npm run test
```

---

## 🎯 Success Criteria

✅ All tests pass  
✅ Admin can access admin routes  
✅ User cannot access admin routes  
✅ Passwords are hashed (not plaintext)  
✅ JWT tokens are valid and expire in 7 days  
✅ Database has 3 users + departments + ambulances + cabins  

**You're ready to go to production!** 🚀

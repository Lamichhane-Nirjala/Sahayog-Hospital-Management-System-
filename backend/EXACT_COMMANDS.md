# 🎯 EXACT COMMANDS TO RUN - Copy & Paste

## Step 1️⃣: Setup Database

### Windows PowerShell
```powershell
# Create database
psql -U postgres -c "CREATE DATABASE \"Sahayog\";"

# Verify it was created
psql -U postgres -l | findstr Sahayog
```

### Linux/Mac
```bash
# Create database
createdb Sahayog

# Verify
psql -U postgres -l | grep Sahayog
```

---

## Step 2️⃣: Install Backend Dependencies

```bash
cd backend
npm install
```

**Expected output:**
```
added 156 packages, and audited 156 packages in 25s
```

---

## Step 3️⃣: Seed Database (Create Admin User)

```bash
npm run seed
```

**Expected output:**
```
Starting database seeding...
✓ Admin user created
✓ Test user created
✓ Departments created
✓ Test doctor created
✓ Test ambulances created
✓ Test cabins created

✓ Database seeding completed successfully!
```

---

## Step 4️⃣: Start Server

```bash
npm start
```

**Expected output:**
```
✓ Server is running on port 5000
✓ Environment: development
✓ Database: Sahayog
✓ API URL: http://localhost:5000
```

---

## Step 5️⃣: Test Login (In Another Terminal)

### Using cURL (Windows, Linux, Mac)

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@sahayog.com\",\"password\":\"Admin@123\"}"
```

**Expected response:**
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
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## Step 6️⃣: Test Admin Access (Using Token from Step 5)

```bash
# Replace <TOKEN> with the token from login response
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer <TOKEN>"
```

### Example with actual token:
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImVtYWlsIjoiYWRtaW5Ac2FoYXlvZy5jb20iLCJyb2xlIjoiYWRtaW4iLCJmaXJzdE5hbWUiOiJBZG1pbiIsImxhc3ROYW1lIjoiVXNlciIsImlhdCI6MTcwNTAwMDAwMCwiZXhwIjoxNzA1NjA0ODAwfQ.9cK7hZ2pLmQvR3sT5xJ1uY4vF8gH2iK9lN3qO5rP6wS"
```

**Expected response:**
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

## 🧪 All Test Scenarios (Copy & Paste)

### Test 1: Health Check
```bash
curl http://localhost:5000/api/health
```

### Test 2: Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@sahayog.com\",\"password\":\"Admin@123\"}"
```

### Test 3: Doctor Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"doctor@sahayog.com\",\"password\":\"Doctor@123\"}"
```

### Test 4: User Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"user@sahayog.com\",\"password\":\"User@123\"}"
```

### Test 5: Register New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"Sarah\",\"lastName\":\"Johnson\",\"email\":\"sarah@example.com\",\"password\":\"SecurePass123\",\"phone\":\"9876543210\"}"
```

### Test 6: Invalid Password (Too Weak)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"John\",\"lastName\":\"Doe\",\"email\":\"john@example.com\",\"password\":\"weak\"}"
```

### Test 7: Duplicate Email
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"firstName\":\"Another\",\"lastName\":\"Admin\",\"email\":\"admin@sahayog.com\",\"password\":\"NewPass123\"}"
```

### Test 8: Get All Users (Admin Only)
```bash
# First login and get token, then:
curl -X GET http://localhost:5000/api/admin/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN_HERE"
```

### Test 9: Get All Departments
```bash
curl http://localhost:5000/api/departments
```

### Test 10: Get All Doctors
```bash
curl http://localhost:5000/api/doctors
```

### Test 11: Get All Ambulances
```bash
curl http://localhost:5000/api/ambulances
```

### Test 12: Get All Cabins
```bash
curl http://localhost:5000/api/cabins
```

---

## 🔄 Development Mode (Auto-Reload)

Instead of `npm start`, use:

```bash
npm run dev
```

This starts the server with nodemon, which auto-restarts on code changes.

---

## 🗄️ Database Verification Commands

### Check if admin user exists:
```bash
psql -U postgres -d Sahayog -c "SELECT email, role FROM \"Users\" WHERE role='admin';"
```

### Count all users:
```bash
psql -U postgres -d Sahayog -c "SELECT COUNT(*) FROM \"Users\";"
```

### See all users:
```bash
psql -U postgres -d Sahayog -c "SELECT id, email, role, \"isActive\" FROM \"Users\";"
```

### Check departments:
```bash
psql -U postgres -d Sahayog -c "SELECT name FROM \"Departments\";"
```

### Check ambulances:
```bash
psql -U postgres -d Sahayog -c "SELECT \"registrationNumber\", type FROM \"Ambulances\";"
```

### Check cabins:
```bash
psql -U postgres -d Sahayog -c "SELECT \"cabinNumber\", type FROM \"Cabins\";"
```

---

## 🐛 Troubleshooting Commands

### Check if PostgreSQL is running:
```bash
psql -U postgres -c "SELECT 1;"
```

### Check if database exists:
```bash
psql -U postgres -l | grep Sahayog
```

### Drop and recreate database (if needed):
```bash
dropdb Sahayog
createdb Sahayog
npm run seed
```

### Check server logs:
```bash
# If server crashes, check terminal output
# Look for errors starting with "Error:"
```

### Check JWT_SECRET matches:
```bash
# In .env file:
grep JWT_SECRET backend/.env

# In config/config.js:
grep jwtSecret backend/config/config.js
```

### Kill server if stuck on port 5000:

**Windows:**
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (replace PID with number found above)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
lsof -i :5000
kill -9 <PID>
```

---

## 🎯 Complete Quick Setup

Copy and paste this entire block:

```bash
# 1. Create database
createdb Sahayog

# 2. Navigate to backend
cd backend

# 3. Install dependencies
npm install

# 4. Seed database
npm run seed

# 5. Start server
npm start
```

Then in another terminal:

```bash
# 6. Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@sahayog.com\",\"password\":\"Admin@123\"}"
```

---

## ✅ Success Checklist

- [ ] Database created (`createdb Sahayog`)
- [ ] Dependencies installed (`npm install`)
- [ ] Database seeded (`npm run seed` completed with ✓ marks)
- [ ] Server started (`npm start` shows port 5000)
- [ ] Health check passes (`http://localhost:5000/api/health`)
- [ ] Admin login works (returns token)
- [ ] Admin can access dashboard (using token)
- [ ] User cannot access admin routes (403 error expected)
- [ ] All 3 test users exist (admin, doctor, user)
- [ ] All departments exist (6 created)
- [ ] All ambulances exist (3 created)
- [ ] All cabins exist (4 created)

---

## 📱 Using Postman Instead of cURL

1. **Create new request**: POST
2. **URL**: `http://localhost:5000/api/auth/login`
3. **Headers**: 
   - Key: `Content-Type`
   - Value: `application/json`
4. **Body (raw JSON)**:
   ```json
   {
     "email": "admin@sahayog.com",
     "password": "Admin@123"
   }
   ```
5. **Click Send**
6. **Copy token** from response
7. **For protected routes**, add header:
   - Key: `Authorization`
   - Value: `Bearer <token_from_above>`

---

## 🎉 You're Ready!

Just run:
```bash
npm run seed && npm start
```

Then test with admin credentials above. Everything is working! 🚀

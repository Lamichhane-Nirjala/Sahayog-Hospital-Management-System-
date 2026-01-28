# 🎨 Visual Guide - How Everything Works

## 🔄 Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       USER OPENS APP                             │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │   Frontend shows LOGIN form        │
        │   User enters:                     │
        │   - Email: admin@sahayog.com       │
        │   - Password: Admin@123            │
        └────────────────┬───────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │  POST /api/auth/login              │
        │  {                                 │
        │    "email": "admin@sahayog.com"   │
        │    "password": "Admin@123"        │
        │  }                                 │
        └────────────────┬───────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │   authController.login()           │
        │   1. Find user by email            │
        │   2. Get hashed password from DB   │
        │   3. bcrypt.compare(               │
        │        "Admin@123",                │
        │        "$2a$10$xK1.xDz..."         │
        │      )                             │
        └────────────────┬───────────────────┘
                         │
                    MATCH? │
                  ┌────────┴────────┐
                  │                 │
               YES │                NO │
                  │                 │
                  ↓                 ↓
            ✅ VALID          ❌ INVALID
                  │                 │
                  └─────────┬───────┘
                            │
                    ┌───────┴────────┐
                    │                │
                    ↓                ↓
            generateToken()    Return Error:
            jwt.sign({         "Invalid email
              id: "uuid",       or password"
              email: "...",
              role: "admin",
              firstName: "..."
            })
                    │
                    ↓
            Return response:
            {
              "success": true,
              "data": {
                "id": "uuid",
                "email": "admin@sahayog.com",
                "role": "admin",
                "token": "eyJhbGciOiJIUzI1NiIs..."
              }
            }
                    │
                    ↓
        ┌────────────────────────────────────┐
        │ Frontend stores token in           │
        │ localStorage.setItem(              │
        │   'token',                         │
        │   'eyJhbGciOiJIUzI1NiIs...'       │
        │ )                                  │
        └────────────────┬───────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │ User navigates to Admin Dashboard  │
        │ Frontend fetches:                  │
        │ GET /api/admin/dashboard/stats     │
        │ Headers: {                         │
        │   Authorization: Bearer            │
        │   eyJhbGciOiJIUzI1NiIs...         │
        │ }                                  │
        └────────────────┬───────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │ middleware/auth.js                 │
        │ authenticate()                     │
        │ 1. Extract token from header       │
        │ 2. jwt.verify(                     │
        │      token,                        │
        │      "JWT_SECRET"                  │
        │    )                               │
        │ 3. Decode: {                       │
        │      id, email, role, ...          │
        │    }                               │
        └────────────────┬───────────────────┘
                         │
                         ↓
        ┌────────────────────────────────────┐
        │ middleware/auth.js                 │
        │ authorizeAdmin()                   │
        │ Check: role === 'admin'?           │
        └────────────────┬───────────────────┘
                         │
                    IS ADMIN? │
                  ┌────────────┴──────────┐
                  │                       │
               YES │                     NO │
                  │                       │
                  ↓                       ↓
            ✅ ALLOWED              ❌ FORBIDDEN
                  │                       │
                  ↓                       ↓
        Call route handler        Return 403:
        Get dashboard stats      "Access denied.
                  │             Admin privileges
                  │             required."
                  ↓
        Return stats:
        {
          "totalUsers": 3,
          "totalAppointments": 0,
          ...
        }
                  │
                  ↓
        Frontend displays dashboard
```

---

## 🔐 Password Hashing Process

```
Original Password
    │
    │ "Admin@123"
    │
    ↓
Add random SALT
(10 rounds = takes ~100ms)
    │
    │ SALT: $2a$10$xK1.xDz5pM7j9q3r2l5s6
    │
    ↓
Apply hashing algorithm
(bcrypt - irreversible)
    │
    │
    ↓
Hashed Password
"$2a$10$xK1.xDz5pM7j9q3r2l5s6t7u8v9w0x1y2z3a4b5c6d7e8f9g0h1i2j3"
    │
    ↓
Store in Database
Never store original password! ✅
```

---

## 📋 Database Schema

```
Users Table
┌─────────────────────────────────────────────┐
│ id (UUID)                                   │
│ admin@sahayog.com (email, UNIQUE)           │
│ $2a$10$xK1.xDz5pM7j9q... (password)         │
│ Admin (firstName)                           │
│ User (lastName)                             │
│ admin (role)                                │
│ true (isActive)                             │
│ 2024-01-30 10:00:00 (lastLogin)             │
│ 2024-01-30 08:00:00 (createdAt)             │
│ 2024-01-30 10:00:00 (updatedAt)             │
└─────────────────────────────────────────────┘

Departments Table
┌─────────────────────────────────────────────┐
│ Cardiology                                  │
│ Neurology                                   │
│ Orthopedics                                 │
│ ... (6 total)                               │
└─────────────────────────────────────────────┘

Ambulances Table
┌─────────────────────────────────────────────┐
│ AMB-001 (basic, 20/km)                      │
│ AMB-002 (advanced, 50/km)                   │
│ AMB-003 (critical, 100/km)                  │
└─────────────────────────────────────────────┘

Cabins Table
┌─────────────────────────────────────────────┐
│ A-101 (general, 500/day)                    │
│ B-201 (semi-private, 1500/day)              │
│ C-301 (private, 3000/day)                   │
│ D-401 (ICU, 5000/day)                       │
└─────────────────────────────────────────────┘
```

---

## 🎫 JWT Token Structure

```
JWT Token (3 parts separated by dots)
│
├─ HEADER (Base64 encoded)
│  {
│    "alg": "HS256",
│    "typ": "JWT"
│  }
│
├─ PAYLOAD (Base64 encoded)
│  {
│    "id": "550e8400-e29b-41d4-a716-446655440000",
│    "email": "admin@sahayog.com",
│    "role": "admin",
│    "firstName": "Admin",
│    "lastName": "User",
│    "iat": 1705000000,
│    "exp": 1705604800
│  }
│
└─ SIGNATURE (Encrypted)
   HMACSHA256(
     base64UrlEncode(header) + "." +
     base64UrlEncode(payload),
     "your-secret-key-change-in-production-sahayog-2024"
   )

Complete Token:
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImVtYWlsIjoiYWRtaW5Ac2FoYXlvZy5jb20iLCJyb2xlIjoiYWRtaW4iLCJmaXJzdE5hbWUiOiJBZG1pbiIsImxhc3ROYW1lIjoiVXNlciIsImlhdCI6MTcwNTAwMDAwMCwiZXhwIjoxNzA1NjA0ODAwfQ.
9cK7hZ2pLmQvR3sT5xJ1uY4vF8gH2iK9lN3qO5rP6wS
```

---

## 🔄 Request/Response Flow

```
┌──────────────────────────────┐
│     FRONTEND (React)         │
│                              │
│  1. User clicks Login        │
│  2. Enters email & password  │
│  3. Sends HTTP request       │
└────────────┬─────────────────┘
             │
             │ POST /api/auth/login
             │ Content-Type: application/json
             │ {
             │   "email": "admin@sahayog.com",
             │   "password": "Admin@123"
             │ }
             ↓
┌──────────────────────────────┐
│     BACKEND (Express)        │
│                              │
│  Route: POST /api/auth/login │
│  ├─ Receives request         │
│  ├─ Calls authController     │
│  ├─ Validates inputs         │
│  ├─ Finds user in DB         │
│  ├─ Compares password        │
│  ├─ Creates JWT              │
│  └─ Sends response           │
└────────────┬─────────────────┘
             │
             │ HTTP 200 OK
             │ Content-Type: application/json
             │ {
             │   "success": true,
             │   "data": {
             │     "id": "...",
             │     "email": "admin@sahayog.com",
             │     "role": "admin",
             │     "token": "eyJ..."
             │   }
             │ }
             ↓
┌──────────────────────────────┐
│     FRONTEND (React)         │
│                              │
│  1. Receives response        │
│  2. Extracts token           │
│  3. Stores in localStorage   │
│  4. Sets auth state          │
│  5. Redirects to dashboard   │
└──────────────────────────────┘
```

---

## 🛡️ Password Validation

```
Input: "Admin@123"
       │
       ↓
┌──────────────────────────────────┐
│ Validation Rules:                │
├──────────────────────────────────┤
│ ✓ Length: >= 8 characters        │
│   "Admin@123" = 9 chars ✅       │
│                                  │
│ ✓ Uppercase: At least 1          │
│   Contains: A ✅                 │
│                                  │
│ ✓ Lowercase: At least 1          │
│   Contains: d, m, i, n ✅        │
│                                  │
│ ✓ Number: At least 1             │
│   Contains: 1, 2, 3 ✅           │
│                                  │
│ Special chars allowed            │
│   (@, $, !, %, *, ?, &)          │
└──────────────────────────────────┘
       │
       ✓ ALL PASS
       │
       ↓
PASSWORD ACCEPTED ✅
```

---

## 🚫 Password Rejection Examples

```
Input: "password123"
       │
       ├─ Length: 11 ✅
       ├─ Uppercase: ❌ NO UPPERCASE
       ├─ Lowercase: ✅
       └─ Number: ✅
       
Result: ❌ REJECTED
Error: "Password must be at least 8 characters 
         with uppercase, lowercase, and number"

─────────────────────────────────

Input: "PASSWORD123"
       │
       ├─ Length: 11 ✅
       ├─ Uppercase: ✅
       ├─ Lowercase: ❌ NO LOWERCASE
       └─ Number: ✅
       
Result: ❌ REJECTED
Error: "Password must be at least 8 characters 
         with uppercase, lowercase, and number"

─────────────────────────────────

Input: "PasswordABC"
       │
       ├─ Length: 11 ✅
       ├─ Uppercase: ✅
       ├─ Lowercase: ✅
       └─ Number: ❌ NO NUMBER
       
Result: ❌ REJECTED
Error: "Password must be at least 8 characters 
         with uppercase, lowercase, and number"

─────────────────────────────────

Input: "Pass123"
       │
       ├─ Length: 7 ❌ TOO SHORT
       ├─ Uppercase: ✅
       ├─ Lowercase: ✅
       └─ Number: ✅
       
Result: ❌ REJECTED
Error: "Password must be at least 8 characters 
         with uppercase, lowercase, and number"
```

---

## 🎯 Role-Based Access Control

```
USER (role: "user")
├─ Can: Register, Login, View Profile
├─ Can: Book Appointments
├─ Can: Request Ambulances
├─ Can: Book Cabins
└─ Cannot: Access /api/admin/*

DOCTOR (role: "doctor")
├─ Can: Register, Login, View Profile
├─ Can: View Appointments
├─ Can: Approve/Reject Appointments
├─ Can: View Reports
└─ Cannot: Access full /api/admin/*

ADMIN (role: "admin")
├─ Can: Everything
├─ Can: Access /api/admin/*
├─ Can: View Dashboard Stats
├─ Can: Manage Users
├─ Can: Approve Requests
└─ Can: View Transactions
```

---

## 📊 File Structure

```
backend/
│
├─ config/
│  ├─ config.js           ← JWT_SECRET, database config
│  └─ db.js              ← Database connection
│
├─ models/
│  ├─ User.js            ← User schema with password field
│  ├─ Doctor.js
│  ├─ Ambulance.js
│  ├─ Cabin.js
│  └─ index.js           ← Exports all models
│
├─ controllers/
│  ├─ authController.js  ← register(), login(), passwordReset()
│  └─ adminController.js
│
├─ middleware/
│  ├─ auth.js            ← authenticate(), authorizeAdmin()
│  └─ errorHandler.js
│
├─ routes/
│  ├─ auth.js            ← POST /api/auth/register, login
│  ├─ admin.js           ← GET /api/admin/dashboard
│  └─ ...
│
├─ utils/
│  ├─ authHelper.js      ← hashPassword(), generateToken()
│  └─ ...
│
├─ scripts/
│  ├─ seedDatabase.js    ← Creates admin user (Admin@123)
│  └─ runSeed.js
│
├─ .env                  ← JWT_SECRET, database config
├─ package.json          ← bcryptjs, jsonwebtoken
└─ server.js            ← Express app setup
```

---

## ⚡ Command Flow

```
Step 1: npm run seed
├─ Reads seedDatabase.js
├─ Connects to PostgreSQL
├─ Hashes "Admin@123" with bcryptjs
├─ Creates admin user in database
├─ Creates test users
├─ Creates departments
├─ Creates ambulances
├─ Creates cabins
└─ Exits process

Step 2: npm start
├─ Reads server.js
├─ Loads config from config.js
├─ Connects to database
├─ Registers all routes
├─ Starts listening on port 5000
└─ Waits for requests

Step 3: curl ... /api/auth/login
├─ Receives request
├─ Validates email/password format
├─ Queries database for user
├─ Uses bcryptjs to compare password
├─ If match: Creates JWT with jwt.sign()
├─ If no match: Returns 401 error
└─ Sends response to client

Step 4: curl ... /api/admin/dashboard/stats
├─ Receives request with JWT token
├─ middleware/auth.js extracts token
├─ Verifies signature with JWT_SECRET
├─ Decodes payload (id, role, email, ...)
├─ middleware/auth.js checks role === 'admin'
├─ If admin: Calls route handler
├─ If not admin: Returns 403 error
└─ Handler queries database and returns stats
```

---

## ✅ What Happens When You Run Commands

```
$ npm run seed
  │
  ├─ Load seedDatabase.js
  ├─ Connect to PostgreSQL (localhost:5432)
  ├─ Query: SELECT * FROM Users WHERE email='admin@sahayog.com'
  ├─ Result: No user found
  ├─ Hash password: bcrypt.hash('Admin@123', salt)
  │  Output: $2a$10$xK1.xDz5pM7j9q3r2l5s6...
  ├─ Create user:
  │  INSERT INTO "Users" (
  │    id, firstName, lastName, email, password, 
  │    phone, role, isActive, createdAt, updatedAt
  │  ) VALUES (...)
  ├─ Successfully created admin user ✓
  └─ Process exits with code 0

$ npm start
  │
  ├─ Load server.js
  ├─ Import models (connects to DB)
  ├─ Sync database (creates tables if needed)
  ├─ Register auth routes (POST /api/auth/login)
  ├─ Register admin routes (GET /api/admin/dashboard)
  ├─ Listen on port 5000
  └─ Server running ✓

$ curl ... /api/auth/login
  │
  ├─ Express receives request
  ├─ Body: {email: "admin@sahayog.com", password: "Admin@123"}
  ├─ authController.login() executes:
  │  ├─ Find user by email
  │  ├─ Get password hash from DB
  │  ├─ bcryptjs.compare("Admin@123", hash)
  │  │  └─ Applies same algorithm, compares
  │  ├─ Password matches ✓
  │  ├─ jwt.sign({id, role, ...})
  │  │  └─ Creates token with secret key
  │  └─ Returns success response with token
  └─ Frontend receives JWT ✓
```

---

**Everything is visual, simple, and ready to go!** 🎨✨

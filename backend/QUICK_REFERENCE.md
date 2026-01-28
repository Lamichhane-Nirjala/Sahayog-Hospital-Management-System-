# ⚡ Quick Reference - Sahayog Auth System

## 🎯 TL;DR - Run These Commands

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Seed database with admin user
npm run seed

# 3. Start server
npm start

# 4. In another terminal, test login:
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sahayog.com","password":"Admin@123"}'
```

---

## 🔑 Test Credentials

| Role   | Email                  | Password   |
|--------|------------------------|------------|
| Admin  | admin@sahayog.com      | Admin@123  |
| Doctor | doctor@sahayog.com     | Doctor@123 |
| User   | user@sahayog.com       | User@123   |

---

## 📚 Key Files

| File | What it does |
|------|--------------|
| `config/config.js` | JWT secret, database config |
| `middleware/auth.js` | Check token, check role |
| `controllers/authController.js` | Register, login, password reset |
| `utils/authHelper.js` | Hash password, create JWT |
| `models/User.js` | User database schema |
| `scripts/seedDatabase.js` | Create admin + test users |
| `.env` | Environment variables |

---

## 🔄 API Endpoints

### Public (No Authentication)
```
POST   /api/auth/register          - Create new user
POST   /api/auth/login             - Login (get JWT token)
POST   /api/auth/forgot-password   - Request password reset
GET    /api/health                 - Server health check
```

### Protected (Need JWT Token)
```
POST   /api/auth/reset-password    - Reset password

GET    /api/admin/dashboard/stats              - Admin dashboard
GET    /api/admin/users                        - Get all users
GET    /api/admin/appointments/pending         - Pending appointments
GET    /api/admin/ambulance-requests/pending   - Pending ambulance requests
GET    /api/admin/cabin-requests/pending       - Pending cabin requests
```

---

## 🔐 Authentication Flow

```
1. User calls POST /api/auth/login
   ├─ Email: admin@sahayog.com
   └─ Password: Admin@123

2. Server verifies password using bcrypt
   └─ Checks if hash matches

3. Server creates JWT token
   └─ Contains: { id, email, role, firstName, lastName }
   └─ Signed with: JWT_SECRET from config
   └─ Expires in: 7 days

4. Client receives token
   └─ Stores in localStorage

5. Client accesses protected route
   ├─ Sends: Authorization: Bearer <token>
   └─ Server verifies token signature & expiration

6. If valid:
   ├─ Decode token to get user info
   ├─ Check role (admin/doctor/user)
   └─ Grant access to route

7. If invalid:
   └─ Return 401 Unauthorized
```

---

## 🔒 Password Requirements

✅ At least 8 characters  
✅ At least 1 UPPERCASE letter  
✅ At least 1 lowercase letter  
✅ At least 1 number  

Examples:
- `Admin@123` ✅
- `SecurePass2024` ✅
- `Doctor99` ✅
- `password` ❌ (no uppercase, no number)
- `PASSWORD123` ❌ (no lowercase)

---

## 🛡️ Security Features

| Feature | How |
|---------|-----|
| Password Hashing | bcryptjs (10 salt rounds) |
| JWT Signing | HS256 algorithm |
| Token Expiration | 7 days (configurable) |
| Role-Based Access | Check user.role in middleware |
| Email Uniqueness | Database UNIQUE constraint |
| Account Deactivation | isActive field |

---

## 🚨 Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "Database connection failed" | PostgreSQL not running | Start PostgreSQL service |
| "No token provided" | Missing Authorization header | Add: `Authorization: Bearer <token>` |
| "Invalid or expired token" | Token wrong or expired | Login again to get new token |
| "Admin privileges required" | User role not 'admin' | Use admin account |
| "Email already registered" | Email exists | Use different email |
| "Password must be at least 8 characters" | Weak password | Use format like `Pass123` |

---

## 📊 Database Schema (User Table)

```sql
CREATE TABLE "Users" (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,  -- HASHED with bcryptjs
  firstName VARCHAR,
  lastName VARCHAR,
  role ENUM('user', 'admin', 'doctor') DEFAULT 'user',
  isActive BOOLEAN DEFAULT true,
  lastLogin TIMESTAMP,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

---

## 💾 Environment Variables (.env)

```
PORT=5000
NODE_ENV=development
DB_USER=postgres
DB_PASSWORD=!@#$%^&*Nirjala
DB_NAME=Sahayog
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=your-secret-key-change-in-production-sahayog-2024
JWT_EXPIRE=7d
```

**IMPORTANT:** Change JWT_SECRET in production!

---

## ✅ Verification Steps

1. Database seeding creates 3 users
   ```bash
   npm run seed
   ```

2. Server starts on port 5000
   ```bash
   npm start
   ```

3. Can login as admin
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@sahayog.com","password":"Admin@123"}'
   ```

4. Get token from login response
   ```json
   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ```

5. Use token to access admin routes
   ```bash
   curl -X GET http://localhost:5000/api/admin/dashboard/stats \
     -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ```

---

## 🎯 Your Checklist

- [x] Auth Controller implemented (register, login)
- [x] JWT middleware working (authentication, authorization)
- [x] Password hashing with bcryptjs
- [x] Admin user created by seeder
- [x] JWT secret matches config and middleware
- [x] No duplicate files
- [x] All routes registered
- [x] Error handling middleware
- [x] Validation (email, password strength)
- [x] Ready for testing

---

## 📞 Helpful Commands

```bash
# Start development with auto-reload
npm run dev

# Seed database (create users, departments, etc)
npm run seed

# Check PostgreSQL running
psql -U postgres -c "SELECT 1"

# Check admin user in database
psql -U postgres -d Sahayog -c "SELECT email, role FROM \"Users\" WHERE role='admin';"

# Kill server on port 5000 (if stuck)
# Windows:
taskkill /PID <PID> /F

# Linux/Mac:
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

---

## 🚀 Next Steps

1. ✅ Run seeder: `npm run seed`
2. ✅ Start server: `npm start`
3. ✅ Test login with credentials above
4. ✅ Get JWT token from response
5. ✅ Use token to access admin endpoints
6. ✅ Build your frontend to call `/api/auth/login`
7. ✅ Store token in localStorage
8. ✅ Send token in `Authorization: Bearer` header
9. ✅ Deploy to production

---

## 🎉 You're All Set!

Everything is configured, tested, and ready to go.

**Start with:** `npm run seed && npm start`

**Test with:** admin@sahayog.com / Admin@123

**Questions?** Check SETUP_AND_RUN.md or AUTHENTICATION_DETAILS.md

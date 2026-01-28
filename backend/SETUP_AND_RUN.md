# 🏥 Sahayog Healthcare System - Setup & Run Guide

## 📋 Project Status

✅ **Authentication System**: Fully implemented  
✅ **JWT Middleware**: Properly configured  
✅ **Role-Based Access Control**: Admin, Doctor, User roles  
✅ **Database Seeder**: Creates admin + test data  
✅ **Password Hashing**: bcryptjs integrated  

---

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Set Up Database
Ensure PostgreSQL is running and create the database:
```sql
CREATE DATABASE "Sahayog";
```

### Step 3: Seed Database & Start Server
```bash
npm run seed
npm start
```

---

## 🎯 Default Test Accounts

After seeding, you can log in with these credentials:

### 👨‍💼 Admin Account
- **Email**: `admin@sahayog.com`
- **Password**: `Admin@123`
- **Role**: `admin`

### 👨‍⚕️ Doctor Account
- **Email**: `doctor@sahayog.com`
- **Password**: `Doctor@123`
- **Role**: `doctor`

### 👤 User Account
- **Email**: `user@sahayog.com`
- **Password**: `User@123`
- **Role**: `user`

---

## 🔧 Environment Configuration

The `.env` file is already configured with:

```dotenv
# Server
PORT=5000
NODE_ENV=development

# Database (Update these to match your PostgreSQL setup)
DB_USER=postgres
DB_PASSWORD='!@#$%^&*Nirjala'
DB_NAME=Sahayog
DB_HOST=localhost
DB_PORT=5432

# JWT Secret (Already set - matches middleware)
JWT_SECRET=your-secret-key-change-in-production-sahayog-2024
JWT_EXPIRE=7d

# Frontend URLs
FRONTEND_URL=http://localhost:3000
API_URL=http://localhost:5000
```

---

## 📝 Available Scripts

```bash
# Start server (production)
npm start

# Start server with auto-reload (development)
npm run dev

# Seed database with admin + test users
npm run seed
```

---

## 🔐 Authentication API Endpoints

### Register New User
```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "user@example.com",
  "password": "SecurePass123",
  "phone": "9999999999",
  "gender": "Male",
  "dateOfBirth": "1990-01-01"
}
```

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@sahayog.com",
  "password": "Admin@123"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "uuid",
    "firstName": "Admin",
    "lastName": "User",
    "email": "admin@sahayog.com",
    "role": "admin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 🛡️ Using JWT Token

All protected endpoints require the token in the header:

```bash
Authorization: Bearer <your_jwt_token>
```

Example:
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 👨‍💼 Admin Routes (Require Admin Authentication)

```
GET    /api/admin/dashboard/stats                    - Dashboard statistics
GET    /api/admin/appointments/pending               - Pending appointments
PUT    /api/admin/appointments/:appointmentId/approve - Approve appointment
PUT    /api/admin/appointments/:appointmentId/reject  - Reject appointment
GET    /api/admin/users                              - All users
PUT    /api/admin/users/:userId/deactivate           - Deactivate user
GET    /api/admin/transactions                       - All transactions
```

---

## 🔄 Database Seeding Details

Running `npm run seed` creates:

### 🔑 Users
- **Admin** (admin@sahayog.com) - Full system access
- **Doctor** (doctor@sahayog.com) - Doctor specializing in Cardiology
- **Test User** (user@sahayog.com) - Regular user

### 🏥 Departments
- Cardiology, Neurology, Orthopedics, Pediatrics, Dermatology, ENT

### 🚑 Ambulances
- 3 ambulances (basic, advanced, critical) with drivers

### 🏨 Hospital Cabins
- 4 cabin types: General, Semi-Private, Private, ICU

---

## 📊 Password Requirements

All passwords must meet:
- **Minimum 8 characters**
- **At least 1 uppercase letter** (A-Z)
- **At least 1 lowercase letter** (a-z)
- **At least 1 number** (0-9)

❌ Bad: `password123` (no uppercase)  
❌ Bad: `Password` (no number)  
✅ Good: `Admin@123` (has all requirements)

---

## 🧪 Testing Login Flow

### 1. Start the server
```bash
npm start
```

### 2. Login with admin account
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sahayog.com",
    "password": "Admin@123"
  }'
```

### 3. Use token to access admin endpoints
```bash
curl -X GET http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer <token_from_login_response>"
```

---

## ✅ Verification Checklist

- [x] JWT secret matches in config.js and auth middleware
- [x] bcryptjs is installed and used for password hashing
- [x] Register endpoint validates password strength
- [x] Login endpoint returns JWT token with { id, role }
- [x] Admin middleware checks role === 'admin'
- [x] Seeder creates admin with correct role
- [x] All models use Sequelize with UUID primary keys
- [x] Error handling middleware is in place

---

## 🐛 Troubleshooting

### "Database connection failed"
- Ensure PostgreSQL is running
- Check DB_USER, DB_PASSWORD, DB_HOST in .env
- Verify database "Sahayog" exists

### "Authentication failed"
- Verify token is passed in Authorization header
- Check JWT_SECRET matches in config.js
- Ensure token hasn't expired (7 days default)

### "Admin user not found after seeding"
- Run `npm run seed` again
- Check database with: `SELECT * FROM "Users" WHERE email='admin@sahayog.com';`

### "Password validation failed"
- Ensure password has: uppercase, lowercase, number, 8+ chars
- Example valid password: `Admin@123`

---

## 📚 Key Files

| File | Purpose |
|------|---------|
| `config/config.js` | Environment & JWT configuration |
| `middleware/auth.js` | JWT verification & role authorization |
| `controllers/authController.js` | Register & login logic |
| `utils/authHelper.js` | Password hashing & token generation |
| `scripts/seedDatabase.js` | Admin & test data creation |
| `models/User.js` | User database schema |

---

## 🎉 You're Ready!

Your project is fully configured and ready to run. All you need to do is:

```bash
npm install
npm run seed
npm start
```

Then test with the admin account: `admin@sahayog.com / Admin@123`

Happy coding! 🚀

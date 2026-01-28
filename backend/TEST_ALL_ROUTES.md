# 🧪 Test All Routes - Quick Guide

## ✅ What Was Fixed

All route ordering issues have been corrected. Specific routes (like `/my-appointments`, `/department/:id`) now come **before** generic routes (like `/:id`).

---

## 🚀 Step 1: Restart Server

```bash
# Kill the current server (Ctrl+C)
# Then restart
npm start
```

---

## 🧪 Step 2: Login to Get Admin Token

```bash
# Get admin token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sahayog.com","password":"Admin@123"}'
```

**Response will include a token - copy it**

Then set it as a variable (replace with your actual token):

```bash
# Linux/Mac
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Windows PowerShell
$TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 🧪 Test Each Feature

### Doctors ✅
```bash
# Get all doctors
curl http://localhost:5000/api/doctors

# Get doctors by department
curl http://localhost:5000/api/doctors/department/DEPT_ID

# Get specific doctor
curl http://localhost:5000/api/doctors/DOCTOR_ID
```

### Appointments ✅
```bash
# Book appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"doctorId":"UUID","date":"2024-02-01","time":"10:00"}'

# Get my appointments
curl http://localhost:5000/api/appointments/my-appointments \
  -H "Authorization: Bearer $TOKEN"

# Get all appointments (admin)
curl http://localhost:5000/api/appointments/all \
  -H "Authorization: Bearer $TOKEN"

# Get specific appointment
curl http://localhost:5000/api/appointments/APPT_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Reports ✅
```bash
# Create report
curl -X POST http://localhost:5000/api/reports \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"appointmentId":"UUID","findings":"test"}'

# Get my reports
curl http://localhost:5000/api/reports/my-reports \
  -H "Authorization: Bearer $TOKEN"

# Get all reports (admin)
curl http://localhost:5000/api/reports/all \
  -H "Authorization: Bearer $TOKEN"

# Get specific report
curl http://localhost:5000/api/reports/REPORT_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Ratings ✅
```bash
# Create rating
curl -X POST http://localhost:5000/api/ratings \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"doctorId":"UUID","rating":5,"comment":"Great!"}'

# Get my ratings
curl http://localhost:5000/api/ratings/my-ratings \
  -H "Authorization: Bearer $TOKEN"

# Get doctor ratings
curl http://localhost:5000/api/ratings/doctor/DOCTOR_ID

# Update rating
curl -X PUT http://localhost:5000/api/ratings/RATING_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rating":4,"comment":"Good"}'

# Delete rating
curl -X DELETE http://localhost:5000/api/ratings/RATING_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Ambulances ✅
```bash
# Get all ambulances
curl http://localhost:5000/api/ambulances

# Get specific ambulance
curl http://localhost:5000/api/ambulances/AMB_ID

# Book ambulance
curl -X POST http://localhost:5000/api/ambulances/booking/book \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ambulanceId":"UUID","pickupLocation":"...","dropoffLocation":"..."}'

# Get my bookings
curl http://localhost:5000/api/ambulances/booking/my-bookings \
  -H "Authorization: Bearer $TOKEN"

# Get all bookings (admin)
curl http://localhost:5000/api/ambulances/booking/all \
  -H "Authorization: Bearer $TOKEN"
```

### Cabins ✅
```bash
# Get all cabins
curl http://localhost:5000/api/cabins

# Get specific cabin
curl http://localhost:5000/api/cabins/CABIN_ID

# Book cabin
curl -X POST http://localhost:5000/api/cabins/booking/book \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"cabinId":"UUID","startDate":"2024-02-01","endDate":"2024-02-05"}'

# Get my bookings
curl http://localhost:5000/api/cabins/booking/my-bookings \
  -H "Authorization: Bearer $TOKEN"

# Get all bookings (admin)
curl http://localhost:5000/api/cabins/booking/all \
  -H "Authorization: Bearer $TOKEN"
```

### Departments ✅
```bash
# Get all departments
curl http://localhost:5000/api/departments

# Get specific department
curl http://localhost:5000/api/departments/DEPT_ID
```

### Notifications ✅
```bash
# Get my notifications
curl http://localhost:5000/api/notifications \
  -H "Authorization: Bearer $TOKEN"

# Get unread count
curl http://localhost:5000/api/notifications/unread-count \
  -H "Authorization: Bearer $TOKEN"

# Get admin notifications
curl http://localhost:5000/api/notifications/admin \
  -H "Authorization: Bearer $TOKEN"

# Get admin unread count
curl http://localhost:5000/api/notifications/admin/unread-count \
  -H "Authorization: Bearer $TOKEN"

# Mark as read
curl -X PUT http://localhost:5000/api/notifications/NOTIF_ID/read \
  -H "Authorization: Bearer $TOKEN"

# Mark all as read
curl -X PUT http://localhost:5000/api/notifications/read-all \
  -H "Authorization: Bearer $TOKEN"

# Delete notification
curl -X DELETE http://localhost:5000/api/notifications/NOTIF_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Transactions ✅
```bash
# Create transaction
curl -X POST http://localhost:5000/api/transactions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bookingId":"UUID","amount":1000,"type":"ambulance"}'

# Get my transactions
curl http://localhost:5000/api/transactions/my-transactions \
  -H "Authorization: Bearer $TOKEN"

# Get all transactions (admin)
curl http://localhost:5000/api/transactions \
  -H "Authorization: Bearer $TOKEN"

# Get transaction stats (admin)
curl http://localhost:5000/api/transactions/stats/revenue \
  -H "Authorization: Bearer $TOKEN"

# Get specific transaction
curl http://localhost:5000/api/transactions/TRANS_ID \
  -H "Authorization: Bearer $TOKEN"

# Update transaction status (admin)
curl -X PUT http://localhost:5000/api/transactions/TRANS_ID/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'
```

### Users ✅
```bash
# Get my profile
curl http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Update my profile
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone":"9876543210","city":"Delhi"}'

# Get all users (admin)
curl http://localhost:5000/api/users \
  -H "Authorization: Bearer $TOKEN"

# Get specific user
curl http://localhost:5000/api/users/USER_ID \
  -H "Authorization: Bearer $TOKEN"

# Update user (admin)
curl -X PUT http://localhost:5000/api/users/USER_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"isActive":true}'

# Deactivate user (admin)
curl -X DELETE http://localhost:5000/api/users/USER_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Admin ✅
```bash
# Dashboard stats
curl http://localhost:5000/api/admin/dashboard/stats \
  -H "Authorization: Bearer $TOKEN"

# Get pending appointments
curl http://localhost:5000/api/admin/appointments/pending \
  -H "Authorization: Bearer $TOKEN"

# Approve appointment
curl -X PUT http://localhost:5000/api/admin/appointments/APPT_ID/approve \
  -H "Authorization: Bearer $TOKEN"

# Get pending ambulance requests
curl http://localhost:5000/api/admin/ambulance-requests/pending \
  -H "Authorization: Bearer $TOKEN"

# Approve ambulance request
curl -X PUT http://localhost:5000/api/admin/ambulance-requests/BOOKING_ID/approve \
  -H "Authorization: Bearer $TOKEN"

# Get pending cabin requests
curl http://localhost:5000/api/admin/cabin-requests/pending \
  -H "Authorization: Bearer $TOKEN"

# Approve cabin request
curl -X PUT http://localhost:5000/api/admin/cabin-requests/BOOKING_ID/approve \
  -H "Authorization: Bearer $TOKEN"
```

---

## ✅ Success Indicators

If all tests pass:
- ✅ Specific routes work (`/my-appointments`, `/all`, `/department/:id`)
- ✅ Generic routes work (`/:id`)
- ✅ All features are accessible
- ✅ Authentication works
- ✅ Authorization works (admin/doctor/user)

---

## 🎉 All Routes Are Now Fixed!

Every feature should now work properly. The routing conflicts have been resolved!

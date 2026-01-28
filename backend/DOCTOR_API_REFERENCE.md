# 👨‍⚕️ Doctor Feature - API Quick Reference

## 🎯 What Doctor Feature Does

**Manages healthcare professionals in the system**

- Stores doctor credentials (qualifications, experience, license)
- Links doctors to hospital departments (specialties)
- Manages consultation fees
- Handles doctor availability (schedule)
- Tracks doctor ratings from patients
- Enables appointment bookings with specific doctors
- Creates medical reports by doctors

---

## 🔌 API Endpoints

### 1. Get All Doctors (Public - No Auth Required)
```bash
GET /api/doctors

Query Parameters (optional):
  ?limit=10          # Items per page
  ?offset=0          # Skip items
  ?departmentId=xyz  # Filter by department
  ?specialization=Cardiologist  # Filter by specialty
  ?isActive=true     # Filter active/inactive

Example:
curl http://localhost:5000/api/doctors?departmentId=cardiology-id&limit=10

Response:
{
  "success": true,
  "data": [
    {
      "id": "doc-uuid",
      "userId": "user-uuid",
      "departmentId": "cardio-uuid",
      "specialization": "Cardiologist",
      "qualification": "MD, DM",
      "experience": 10,
      "consultationFee": 1000,
      "licenseNumber": "LIC-001",
      "availableDays": {...},
      "startTime": "09:00",
      "endTime": "17:00",
      "isActive": true,
      "user": {
        "id": "user-uuid",
        "firstName": "Dr.",
        "lastName": "Smith",
        "email": "dr.smith@sahayog.com",
        "phone": "9999999999"
      },
      "department": {
        "id": "cardio-uuid",
        "name": "Cardiology"
      }
    },
    ...
  ],
  "pagination": {
    "total": 50,
    "limit": 10,
    "offset": 0,
    "pages": 5
  }
}
```

---

### 2. Get Doctors by Department (Public)
```bash
GET /api/doctors/department/:departmentId

Example:
curl http://localhost:5000/api/doctors/department/cardiology-uuid

Response:
{
  "success": true,
  "data": [
    {
      "id": "doc-uuid",
      "specialization": "Cardiologist",
      "qualification": "MD, DM",
      "experience": 10,
      "consultationFee": 1000,
      "user": {
        "firstName": "Dr.",
        "lastName": "Smith",
        "email": "dr.smith@sahayog.com"
      },
      ...
    },
    ...
  ]
}
```

---

### 3. Get Specific Doctor (Public)
```bash
GET /api/doctors/:doctorId

Example:
curl http://localhost:5000/api/doctors/doctor-uuid

Response:
{
  "success": true,
  "data": {
    "id": "doc-uuid",
    "specialization": "Cardiologist",
    "qualification": "MD, DM",
    "experience": 10,
    "consultationFee": 1000,
    "licenseNumber": "LIC-001",
    "availableDays": {
      "Monday": true,
      "Tuesday": true,
      ...
    },
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true,
    "user": {
      "id": "user-uuid",
      "firstName": "Dr.",
      "lastName": "Smith",
      "email": "dr.smith@sahayog.com",
      "phone": "9999999999"
    },
    "department": {
      "id": "cardio-uuid",
      "name": "Cardiology",
      "description": "Heart diseases"
    },
    "ratings": [
      {
        "id": "rating-uuid",
        "rating": 5,
        "comment": "Excellent doctor!",
        "user": {
          "firstName": "John",
          "lastName": "Doe"
        }
      },
      ...
    ],
    "averageRating": 4.8
  }
}
```

---

### 4. Create Doctor (Admin Only)
```bash
POST /api/doctors
Authorization: Bearer <admin-token>
Content-Type: application/json

Body:
{
  "userId": "user-uuid",
  "departmentId": "department-uuid",
  "specialization": "Cardiologist",
  "qualification": "MD (Medicine), DM (Cardiology)",
  "experience": 10,
  "consultationFee": 1000,
  "licenseNumber": "LIC-12345"
}

Example:
curl -X POST http://localhost:5000/api/doctors \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "patient-uuid",
    "departmentId": "cardio-uuid",
    "specialization": "Cardiologist",
    "qualification": "MD, DM",
    "experience": 10,
    "consultationFee": 1000,
    "licenseNumber": "LIC-001"
  }'

Response:
{
  "success": true,
  "message": "Doctor created successfully",
  "data": {
    "id": "new-doc-uuid",
    "userId": "user-uuid",
    "departmentId": "cardio-uuid",
    "specialization": "Cardiologist",
    "qualification": "MD, DM",
    "experience": 10,
    "consultationFee": 1000,
    "licenseNumber": "LIC-001",
    "isActive": true
  }
}

Side Effect:
- User's role updated to 'doctor'
- User can now receive appointments
- User can create medical reports
```

---

### 5. Update Doctor Profile (Doctor or Admin)
```bash
PUT /api/doctors/:doctorId
Authorization: Bearer <doctor-or-admin-token>
Content-Type: application/json

Body (all fields optional):
{
  "specialization": "Updated Specialization",
  "qualification": "New Qualification",
  "experience": 12,
  "consultationFee": 1200,
  "licenseNumber": "NEW-LIC-001",
  "availableDays": {
    "Monday": true,
    "Tuesday": true,
    "Wednesday": true,
    "Thursday": true,
    "Friday": true,
    "Saturday": false,
    "Sunday": false
  },
  "startTime": "08:00",
  "endTime": "18:00",
  "isActive": true
}

Example:
curl -X PUT http://localhost:5000/api/doctors/doctor-uuid \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consultationFee": 1200,
    "startTime": "08:00",
    "endTime": "18:00"
  }'

Response:
{
  "success": true,
  "message": "Doctor updated successfully",
  "data": {
    "id": "doctor-uuid",
    "specialization": "Cardiologist",
    "consultationFee": 1200,
    "startTime": "08:00",
    "endTime": "18:00",
    ...
  }
}
```

---

## 📊 Doctor Data Fields

| Field | Type | Purpose | Example |
|-------|------|---------|---------|
| id | UUID | Unique identifier | `550e8400-e29b-41d4-a716-446655440001` |
| userId | UUID | Links to User record | Points to doctor's user account |
| departmentId | UUID | Links to Department | Cardiology, Neurology, etc. |
| specialization | String | Doctor's specialty | "Cardiologist" |
| qualification | String | Degrees/Certificates | "MD, DM (Cardiology)" |
| experience | Integer | Years of experience | 10, 15, 20 |
| consultationFee | Decimal | Price per appointment | 1000, 800, 1200 |
| licenseNumber | String | Medical license (unique) | "LIC-001" |
| availableDays | JSON | Days doctor works | `{Monday: true, ..., Saturday: false}` |
| startTime | String | Office opening time | "09:00" |
| endTime | String | Office closing time | "17:00" |
| isActive | Boolean | Can accept appointments | true/false |
| createdAt | DateTime | When record created | "2024-01-15T10:00:00Z" |
| updatedAt | DateTime | When record last updated | "2024-01-30T14:30:00Z" |

---

## 🔐 Who Can Do What

### Patients (role: 'user')
```
✅ GET /api/doctors                    - Search all doctors
✅ GET /api/doctors/department/:id     - Find doctors by specialty
✅ GET /api/doctors/:id                - View doctor profile
❌ POST /api/doctors                   - Cannot create (admin only)
❌ PUT /api/doctors/:id                - Cannot update (doctor/admin only)
```

### Doctors (role: 'doctor')
```
✅ GET /api/doctors                    - View all doctors
✅ GET /api/doctors/:id                - View doctor profile
✅ PUT /api/doctors/:id                - Update own profile only
❌ POST /api/doctors                   - Cannot create new doctor
❌ PUT /api/doctors/:id (others)       - Cannot modify other doctors
```

### Admins (role: 'admin')
```
✅ GET /api/doctors                    - View all doctors
✅ GET /api/doctors/:id                - View any doctor profile
✅ POST /api/doctors                   - Create new doctor
✅ PUT /api/doctors/:id                - Update any doctor profile
✅ See in admin dashboard              - Doctor statistics
```

---

## 🔗 Doctor Relationships

### Doctor ← User
```
One doctor belongs to ONE user (one-to-one)
User has basic info: firstName, lastName, email, phone
Doctor has professional info: specialization, fees, license
```

### Doctor ← Department
```
One doctor belongs to ONE department (many-to-one)
Department: Cardiology, Neurology, Orthopedics, etc.
Multiple doctors can be in same department
```

### Doctor → Appointment
```
One doctor can have MANY appointments (one-to-many)
Patients book appointments with specific doctors
```

### Doctor → Rating
```
One doctor can have MANY ratings (one-to-many)
Patients rate doctors after appointment
Doctor's average rating calculated from all ratings
```

### Doctor → Report
```
One doctor can create MANY reports (one-to-many)
Doctor creates medical report after appointment
Reports contain findings, medications, follow-up
```

---

## 💡 Common Workflows

### Workflow 1: Patient Searches & Finds Cardiologist
```
1. Patient opens app
2. Patient clicks: "Find Doctor"
3. System: GET /api/doctors/department/cardiology-uuid
4. Shows: List of all cardiologists
5. Patient clicks: "Dr. Smith - 4.8 ⭐ - $1000"
6. System: GET /api/doctors/smith-uuid
7. Shows: Full profile with ratings
8. Patient clicks: "Book Appointment"
```

### Workflow 2: Admin Creates New Doctor
```
1. Admin opens admin panel
2. Admin clicks: "Register New Doctor"
3. Admin selects: User (from existing users)
4. Admin selects: Department (Cardiology)
5. Admin enters: Qualification, Experience, Fee, License
6. Admin clicks: "Create Doctor"
7. System: POST /api/doctors
8. User role changed to 'doctor'
9. Doctor can now receive appointments
```

### Workflow 3: Doctor Updates Availability
```
1. Doctor logs in
2. Doctor clicks: "My Profile"
3. Doctor updates:
   - availableDays: {Mon-Fri: true, Sat-Sun: false}
   - startTime: "09:00"
   - endTime: "17:00"
   - consultationFee: $1200
4. Doctor clicks: "Save Changes"
5. System: PUT /api/doctors/doctor-uuid
6. Updates applied immediately
7. Patients see new availability
```

### Workflow 4: Patient Rates Doctor
```
1. Appointment completed
2. Patient receives notification
3. Patient clicks: "Rate Doctor"
4. Patient gives: 5 stars + Comment
5. System: POST /api/ratings
6. Doctor's average rating updated
7. Other patients see the new rating
```

---

## 🎯 Why Doctor Feature Exists

| Reason | Explanation |
|--------|-------------|
| **Core Business** | Doctors are the service provider in healthcare |
| **Specialization** | Patients need to find right specialist (cardiology, neurology, etc.) |
| **Quality Control** | Track credentials, experience, licenses |
| **Pricing** | Different doctors charge different fees |
| **Scheduling** | Manage doctor availability and time slots |
| **Reputation** | Build trust through ratings and reviews |
| **Revenue** | Track which doctors generate most revenue |
| **Compliance** | Store licenses for legal/regulatory compliance |
| **Appointments** | Link patients to specific doctors for booking |
| **Reports** | Enable doctors to create medical records |

---

## 🧪 Test Examples

### Test 1: Get All Doctors
```bash
curl http://localhost:5000/api/doctors
```

### Test 2: Get Doctors in Cardiology
```bash
# First, get department UUID from: GET /api/departments
curl http://localhost:5000/api/doctors/department/CARDIO-UUID
```

### Test 3: Get Specific Doctor
```bash
curl http://localhost:5000/api/doctors/DOCTOR-UUID
```

### Test 4: Create Doctor (Requires Admin Token)
```bash
curl -X POST http://localhost:5000/api/doctors \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER-UUID",
    "departmentId": "DEPT-UUID",
    "specialization": "Cardiologist",
    "qualification": "MD, DM",
    "experience": 10,
    "consultationFee": 1000,
    "licenseNumber": "LIC-001"
  }'
```

### Test 5: Update Doctor Profile
```bash
curl -X PUT http://localhost:5000/api/doctors/DOCTOR-UUID \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "consultationFee": 1200,
    "isActive": true
  }'
```

---

## ✅ Summary

| Aspect | Details |
|--------|---------|
| **Purpose** | Manage healthcare professionals |
| **Key Info** | Specialization, qualifications, experience, fees, availability |
| **Related To** | Users, Departments, Appointments, Ratings, Reports |
| **Access** | Public (search), Doctor (update own), Admin (full control) |
| **Critical for** | Appointment booking, patient search, quality assurance |
| **Business Value** | Revenue tracking, doctor reputation, specialist matching |

**Doctor.js is ESSENTIAL - without it, Sahayog cannot function as a healthcare platform!** 👨‍⚕️✨

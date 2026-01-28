# 👨‍⚕️ Doctor Feature - Complete Explanation

## 🎯 What is the Doctor Feature?

The **Doctor feature** in Sahayog is a **healthcare professional management system** that allows the platform to manage doctors, their specializations, availability, and services.

---

## 🏥 Why Do We Need Doctor.js?

Sahayog is a **Healthcare Management System**. Doctors are the core of healthcare delivery. Without doctors, users can't book appointments, get medical services, or receive treatment.

### Core Components:

```
Sahayog Healthcare System
├── Users (Patients)
├── Doctors ← YOU ARE HERE
├── Departments (specialties)
├── Appointments (booking system)
├── Ambulances (emergency services)
├── Cabins (hospital rooms)
└── Reports (medical records)
```

---

## 📋 Doctor Model Fields

```javascript
{
  id: UUID (unique identifier),
  userId: FK → User (links to user account),
  departmentId: FK → Department (e.g., Cardiology),
  
  // Professional Info
  specialization: STRING (e.g., "Cardiologist"),
  qualification: STRING (e.g., "MD (Medicine), DM (Cardiology)"),
  experience: INTEGER (years of experience),
  licenseNumber: STRING (unique medical license),
  
  // Service Info
  consultationFee: DECIMAL (price per appointment),
  
  // Availability
  availableDays: JSON ({
    Monday: true,
    Tuesday: true,
    ...
    Saturday: false,
    Sunday: false
  }),
  startTime: STRING (e.g., "09:00"),
  endTime: STRING (e.g., "17:00"),
  
  // Status
  isActive: BOOLEAN (doctor is available/unavailable)
}
```

---

## 🔄 Doctor Relationships

```
Doctor
├── Belongs to User
│   └── Can have firstName, lastName, email, phone, etc.
├── Belongs to Department
│   └── Cardiology, Neurology, Orthopedics, etc.
├── Has Many Appointments
│   └── Patients book appointments with doctors
├── Has Many Ratings
│   └── Patients rate doctors after appointments
└── Has Many Reports
    └── Doctors create medical reports
```

---

## 🎯 Key Features

### 1. **Doctor Registration**
```javascript
// Admin creates a doctor
POST /api/doctors
{
  "userId": "user-uuid",
  "departmentId": "cardiology-uuid",
  "specialization": "Cardiologist",
  "qualification": "MD (Medicine), DM (Cardiology)",
  "experience": 10,
  "consultationFee": 1000,
  "licenseNumber": "LIC-12345"
}

// Response: Doctor record created + User role changed to 'doctor'
```

### 2. **Find Doctors**
```javascript
// Patients search for doctors
GET /api/doctors

// Filter by department
GET /api/doctors/department/:departmentId

// Filter by specialization
GET /api/doctors?specialization=Cardiologist

// Get specific doctor
GET /api/doctors/:doctorId
  └─ Returns: Name, qualification, experience, ratings, availability
```

### 3. **Doctor Profile**
```javascript
Doctor Profile includes:
├── Name & Contact Info (from User)
├── Specialization (e.g., Heart Disease)
├── Qualifications (degrees, certifications)
├── Experience (years)
├── Consultation Fee (price)
├── License Number (verified)
├── Available Days & Hours (when can patients book)
├── Average Rating (from patient reviews)
└── Is Active (accepting appointments)
```

### 4. **Doctor Availability**
```javascript
availableDays: {
  "Monday": true,    // Doctor works Monday
  "Tuesday": true,
  "Wednesday": true,
  "Thursday": true,
  "Friday": true,
  "Saturday": false, // Doctor doesn't work Saturday
  "Sunday": false
},
startTime: "09:00",  // Office opens at 9 AM
endTime: "17:00"     // Office closes at 5 PM
```

---

## 👥 Doctor vs User

### User (Patient)
```javascript
{
  role: 'user',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '9999999999',
  // ... other patient info
}
```

### Doctor (Medical Professional)
```javascript
// Uses User model for basic info
{
  firstName: 'Dr.',
  lastName: 'Smith',
  email: 'dr.smith@sahayog.com',
  phone: '9999999997',
  role: 'doctor'
}

// PLUS Doctor model for professional info
{
  userId: 'user-uuid',
  departmentId: 'cardiology-uuid',
  specialization: 'Cardiologist',
  qualification: 'MD (Medicine), DM (Cardiology)',
  experience: 10,
  consultationFee: 1000,
  licenseNumber: 'LIC-001'
}
```

---

## 📊 Use Cases

### Use Case 1: Patient Searching for a Cardiologist
```
1. Patient opens app
2. Searches: "Find Cardiologist"
3. System queries: Doctor.departmentId = 'cardiology'
4. Returns: List of all cardiologists
5. Patient sees: Names, qualifications, experience, ratings, fees
6. Patient clicks: Dr. Smith (5.0 ⭐, 10 years exp, $1000)
7. Patient books: Appointment with selected doctor
```

### Use Case 2: Admin Managing Doctors
```
1. Admin logs in
2. Admin creates new doctor: POST /api/doctors
3. System creates:
   - User account (with role: 'doctor')
   - Doctor profile (with specialization, fees, etc.)
4. Doctor can now:
   - Receive appointment bookings
   - Create medical reports
   - View patient information
   - See ratings from patients
```

### Use Case 3: Doctor Availability Management
```
Doctor Schedule:
- Works Monday to Friday
- Office hours: 9 AM to 5 PM
- Can set busy days (leave, conference, etc.)
- Can update consultation fee
- Can update availability slots
```

### Use Case 4: Patient Booking Appointment
```
1. Patient searches doctors
2. Finds "Dr. Smith - Cardiologist - $1000"
3. Checks availability:
   - Must be available that day
   - Must be within office hours (9 AM - 5 PM)
   - Must have free time slot
4. Books appointment
5. Appointment links to Doctor ID
6. Doctor receives appointment notification
```

### Use Case 5: Patient Rating Doctor
```
1. Appointment completed
2. Patient rates: 5 stars ⭐⭐⭐⭐⭐
3. Adds comment: "Very professional and caring"
4. Doctor's average rating updated
5. Other patients see the rating
```

---

## 🔗 How Doctors Connect to Other Features

### Appointments ← Doctor
```
Appointment {
  doctorId: "uuid",  // Links to Doctor
  userId: "uuid",    // Links to User (patient)
  appointmentDate: "2024-02-01",
  status: "approved"
}

Doctor handles:
- Validates availability for appointment slot
- Calculates consultation fee
- Creates medical report after appointment
```

### Ratings ← Doctor
```
Rating {
  doctorId: "uuid",
  userId: "uuid",
  rating: 5,
  comment: "Excellent service"
}

Doctor benefit:
- Builds reputation through ratings
- Average rating shown to patients
- Helps attract more patients
```

### Reports ← Doctor
```
Report {
  doctorId: "uuid",
  appointmentId: "uuid",
  findings: "Patient has high cholesterol",
  medications: "...",
  nextCheckup: "2024-03-01"
}

Doctor creates:
- Medical findings from appointments
- Prescriptions
- Follow-up recommendations
```

### Department ← Doctor
```
Department {
  id: "cardiology-uuid",
  name: "Cardiology",
  description: "Heart diseases"
}

Doctor belongs to:
- One department (specialization area)
- Multiple doctors can be in same department
- Patients search by department
```

---

## 🎬 Complete Flow Example

```
STEP 1: Admin Creates Doctor
┌─────────────────────────────────┐
│ Admin creates doctor account    │
├─────────────────────────────────┤
│ POST /api/doctors               │
│ {                               │
│   "userId": "user-123",         │
│   "departmentId": "cardio-xyz"  │
│   "specialization": "...",      │
│   ...                           │
│ }                               │
└─────────────────────────────────┘
           ↓
Creates 2 things:
- User record (with role: 'doctor')
- Doctor record (with specialization, fees, etc.)

STEP 2: Patient Searches for Doctor
┌─────────────────────────────────┐
│ Patient: "Show me cardiologists"│
├─────────────────────────────────┤
│ GET /api/doctors/department/... │
└─────────────────────────────────┘
           ↓
Returns: List of all doctors in Cardiology department
- Dr. Smith (10 years, $1000, 4.8 ⭐)
- Dr. Johnson (8 years, $800, 4.5 ⭐)
- Dr. Williams (15 years, $1200, 5.0 ⭐)

STEP 3: Patient Views Doctor Profile
┌─────────────────────────────────┐
│ Patient clicks: Dr. Smith       │
├─────────────────────────────────┤
│ GET /api/doctors/doctor-id      │
└─────────────────────────────────┘
           ↓
Shows:
- Name: Dr. Smith
- Qualification: MD (Medicine), DM (Cardiology)
- Experience: 10 years
- License: LIC-001
- Fee: $1000
- Available: Mon-Fri, 9 AM-5 PM
- Rating: 4.8 ⭐ (from 125 reviews)
- Availability: Check calendar

STEP 4: Patient Books Appointment
┌──────────────────────────────────┐
│ Patient: Books appointment       │
├──────────────────────────────────┤
│ POST /api/appointments           │
│ {                                │
│   "doctorId": "smith-uuid",      │
│   "appointmentDate": "2024-02-05"│
│   "timeSlot": "10:00",           │
│   "reason": "Chest pain"         │
│ }                                │
└──────────────────────────────────┘
           ↓
Appointment created:
- Status: pending_approval
- Waits for doctor approval

STEP 5: Doctor Reviews Appointment
┌──────────────────────────────────┐
│ Doctor logs in                   │
│ Sees pending appointment         │
│ Reviews patient info             │
│ Approves appointment             │
└──────────────────────────────────┘
           ↓
Appointment status: approved
Patient notified of approval

STEP 6: Appointment Happens
┌──────────────────────────────────┐
│ Patient meets doctor             │
│ Doctor examines patient          │
│ Doctor creates medical report    │
└──────────────────────────────────┘
           ↓
Creates: Report with findings, prescriptions

STEP 7: Patient Rates Doctor
┌──────────────────────────────────┐
│ Patient gives 5 stars ⭐⭐⭐⭐⭐   │
│ Comment: "Great doctor!"         │
└──────────────────────────────────┘
           ↓
Doctor's average rating updated
- Was 4.8 ⭐ (125 reviews)
- Now 4.81 ⭐ (126 reviews)
```

---

## 🔑 Key Operations

### Create Doctor (Admin Only)
```javascript
POST /api/doctors
{
  "userId": "patient-user-id",
  "departmentId": "cardiology-id",
  "specialization": "Cardiologist",
  "qualification": "MD, DM",
  "experience": 10,
  "consultationFee": 1000,
  "licenseNumber": "LIC-001"
}
```

### Get All Doctors (Public)
```javascript
GET /api/doctors
GET /api/doctors?limit=10&offset=0
GET /api/doctors?departmentId=xyz
GET /api/doctors?specialization=Cardiologist
```

### Get Doctor by Department
```javascript
GET /api/doctors/department/:departmentId
// Returns all doctors in that specialty
```

### Get Doctor Details (Public)
```javascript
GET /api/doctors/:doctorId
// Returns full profile with ratings
```

### Update Doctor Profile (Doctor Only)
```javascript
PUT /api/doctors/:doctorId
{
  "consultationFee": 1200,
  "availableDays": {
    "Monday": true,
    ...
  },
  "isActive": true
}
```

---

## 📊 Doctor Statistics

```javascript
// From database:
SELECT COUNT(*) FROM doctors;
// Returns: 50 active doctors

SELECT COUNT(*) FROM doctors 
WHERE departmentId = 'cardiology';
// Returns: 8 cardiologists

SELECT AVG(rating) FROM ratings 
WHERE doctorId = 'smith-uuid';
// Returns: 4.8 stars

SELECT COUNT(*) FROM appointments 
WHERE doctorId = 'smith-uuid' 
AND status = 'completed';
// Returns: 247 completed appointments
```

---

## ✅ Why Doctor.js Exists

1. **Core Service** - Doctors are essential to a healthcare platform
2. **Professional Management** - Track qualifications, licenses, fees
3. **Availability** - Manage doctor schedules and time slots
4. **Quality** - Track ratings and reviews
5. **Specialization** - Organize by medical departments
6. **Appointments** - Link patients to doctors for booking
7. **Reports** - Enable doctors to create medical records
8. **Admin Control** - Admins can manage all doctors
9. **Patient Trust** - Show doctor credentials and ratings
10. **Business Logic** - Calculate fees, manage schedules, process bookings

---

## 🎯 Summary

| Aspect | Details |
|--------|---------|
| **Purpose** | Manage healthcare professionals |
| **Linked to** | Users, Departments, Appointments, Ratings, Reports |
| **Created by** | Admin users |
| **Used by** | Patients (search/book), Doctors (manage profile), Admin (oversight) |
| **Key Info** | Specialization, qualifications, experience, fees, availability |
| **Database** | PostgreSQL, Sequelize ORM |
| **Features** | Search by department, filter by specialization, view ratings, check availability |

**Doctor.js is essential because without it, Sahayog is not a healthcare system - it's just a room booking system!** 👨‍⚕️


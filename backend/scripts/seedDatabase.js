import sequelize from '../config/db.js'
import { User, Department, Doctor, Appointment, Ambulance, AmbulanceBooking, Cabin, CabinBooking, Report, Rating, Transaction, Notification } from '../models/index.js'
import { hashPassword } from '../utils/authHelper.js'

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...')

    // Create Admin User
    const adminExists = await User.findOne({ where: { email: 'admin@sahayog.com' } })
    if (!adminExists) {
      const hashedPassword = await hashPassword('Admin@123')
      await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@sahayog.com',
        password: hashedPassword,
        phone: '9999999999',
        role: 'admin',
        isActive: true
      })
      console.log('✓ Admin user created')
    }

    // Create Test User
    const userExists = await User.findOne({ where: { email: 'user@sahayog.com' } })
    if (!userExists) {
      const hashedPassword = await hashPassword('User@123')
      await User.create({
        firstName: 'John',
        lastName: 'Doe',
        email: 'user@sahayog.com',
        password: hashedPassword,
        phone: '9999999998',
        dateOfBirth: '1990-01-01',
        gender: 'Male',
        role: 'user',
        isActive: true
      })
      console.log('✓ Test user created')
    }

    // Create Departments
    const departments = [
      { name: 'Cardiology', description: 'Heart and Cardiovascular Diseases', icon: '❤️' },
      { name: 'Neurology', description: 'Brain and Nervous System', icon: '🧠' },
      { name: 'Orthopedics', description: 'Bones and Joints', icon: '🦴' },
      { name: 'Pediatrics', description: 'Children Healthcare', icon: '👶' },
      { name: 'Dermatology', description: 'Skin Diseases', icon: '🩹' },
      { name: 'ENT', description: 'Ear, Nose, and Throat', icon: '👂' }
    ]

    for (const dept of departments) {
      const exists = await Department.findOne({ where: { name: dept.name } })
      if (!exists) {
        await Department.create(dept)
      }
    }
    console.log('✓ Departments created')

    // Create Test Doctor
    const doctorUser = await User.findOne({ where: { email: 'doctor@sahayog.com' } })
    if (!doctorUser) {
      const hashedPassword = await hashPassword('Doctor@123')
      const newDoctorUser = await User.create({
        firstName: 'Dr.',
        lastName: 'Smith',
        email: 'doctor@sahayog.com',
        password: hashedPassword,
        phone: '9999999997',
        role: 'doctor',
        isActive: true
      })

      const cardiology = await Department.findOne({ where: { name: 'Cardiology' } })
      await Doctor.create({
        userId: newDoctorUser.id,
        departmentId: cardiology.id,
        specialization: 'Cardiologist',
        qualification: 'MD (Medicine), DM (Cardiology)',
        experience: 10,
        consultationFee: 1000,
        licenseNumber: 'LIC-001'
      })
      console.log('✓ Test doctor created')
    }

    // Create Test Ambulances
    const ambulances = [
      { registrationNumber: 'AMB-001', driverName: 'Raj Kumar', driverPhone: '9999999996', type: 'basic', costPerKm: 20 },
      { registrationNumber: 'AMB-002', driverName: 'Priya Singh', driverPhone: '9999999995', type: 'advanced', costPerKm: 50 },
      { registrationNumber: 'AMB-003', driverName: 'Amit Patel', driverPhone: '9999999994', type: 'critical', costPerKm: 100 }
    ]

    for (const ambulance of ambulances) {
      const exists = await Ambulance.findOne({ where: { registrationNumber: ambulance.registrationNumber } })
      if (!exists) {
        await Ambulance.create(ambulance)
      }
    }
    console.log('✓ Test ambulances created')

    // Create Test Cabins
    const cabins = [
      { cabinNumber: 'A-101', floorNumber: 1, type: 'general', capacity: 2, costPerDay: 500 },
      { cabinNumber: 'B-201', floorNumber: 2, type: 'semi_private', capacity: 1, costPerDay: 1500 },
      { cabinNumber: 'C-301', floorNumber: 3, type: 'private', capacity: 1, costPerDay: 3000 },
      { cabinNumber: 'D-401', floorNumber: 4, type: 'ICU', capacity: 1, costPerDay: 5000 }
    ]

    for (const cabin of cabins) {
      const exists = await Cabin.findOne({ where: { cabinNumber: cabin.cabinNumber } })
      if (!exists) {
        await Cabin.create(cabin)
      }
    }
    console.log('✓ Test cabins created')

    console.log('\n✓ Database seeding completed successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

export default seedDatabase

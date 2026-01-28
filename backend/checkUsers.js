import sequelize from './config/db.js'
import { User } from './models/index.js'

const checkUsers = async () => {
  try {
    console.log('Checking database users...')
    const users = await User.findAll()
    
    if (users.length === 0) {
      console.log('❌ NO USERS FOUND IN DATABASE')
      console.log('Need to seed database')
    } else {
      console.log(`✓ Found ${users.length} users:`)
      users.forEach(user => {
        console.log(`  - ${user.email} (${user.role}) - Active: ${user.isActive}`)
      })
    }

    process.exit(0)
  } catch (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }
}

checkUsers()

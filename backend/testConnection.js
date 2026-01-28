import dotenv from 'dotenv'
dotenv.config()

console.log('=== Database Connection Test ===')
console.log('DB_USER:', process.env.DB_USER)
console.log('DB_PASSWORD:', process.env.DB_PASSWORD)
console.log('DB_NAME:', process.env.DB_NAME)
console.log('DB_HOST:', process.env.DB_HOST)
console.log('DB_PORT:', process.env.DB_PORT)
console.log('================================')

import { Sequelize } from 'sequelize'

const sequelize = new Sequelize(
  process.env.DB_NAME || 'Sahayog',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log
  }
)

try {
  await sequelize.authenticate()
  console.log('✓ Database connection successful!')
} catch (error) {
  console.error('✗ Connection failed:', error.message)
  process.exit(1)
}

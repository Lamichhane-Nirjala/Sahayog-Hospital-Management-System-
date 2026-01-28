import dotenv from 'dotenv'
dotenv.config()

// Helper to remove quotes from env variables
const stripQuotes = (str) => {
  if (!str) return str
  return str.replace(/^["']|["']$/g, '')
}

export default {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    username: process.env.DB_USER || 'postgres',
    password: stripQuotes(process.env.DB_PASSWORD) || 'postgres',
    database: process.env.DB_NAME || 'Sahayog',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    timezone: '+05:30'
  },
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  apiUrl: process.env.API_URL || 'http://localhost:5000'
}

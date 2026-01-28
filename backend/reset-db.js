import dotenv from 'dotenv';
import sequelize from './config/db.js';

dotenv.config();

async function resetDatabase() {
  try {
    console.log('[DB] Dropping all tables...');
    await sequelize.drop({ cascade: true });
    console.log('✅ All tables dropped');
    
    console.log('[DB] Syncing Sequelize models...');
    await sequelize.sync({ force: true });
    console.log('✅ Database reset and synced successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('[ERROR] Database reset failed:', error.message);
    process.exit(1);
  }
}

resetDatabase();

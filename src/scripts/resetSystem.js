import { initDatabase, db } from '../config/database.js';

async function reset() {
  console.log('--- Database Reset Start ---');
  try {
    await initDatabase();
    
    console.log('Clearing booked_slots...');
    await db.query('TRUNCATE TABLE booked_slots');
    
    console.log('Clearing schedule_tokens...');
    await db.query('TRUNCATE TABLE schedule_tokens');
    
    console.log('--- Database Reset SUCCESS ---');
    process.exit(0);
  } catch (err) {
    console.error('--- Database Reset FAILED ---');
    console.error(err);
    process.exit(1);
  }
}

reset();

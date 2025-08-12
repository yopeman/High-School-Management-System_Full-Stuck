require('dotenv').config();
const { pool } = require('../config/database');

async function checkTableStructure() {
  try {
    console.log('🔍 Checking table structure...\n');
    
    const connection = await pool.getConnection();
    
    // Check student_fees table structure
    console.log('📋 student_fees table structure:');
    const [studentFeesColumns] = await connection.execute(`
      DESCRIBE student_fees
    `);
    studentFeesColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    console.log('\n📋 students table structure:');
    const [studentsColumns] = await connection.execute(`
      DESCRIBE students
    `);
    studentsColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    console.log('\n📋 payments table structure:');
    const [paymentsColumns] = await connection.execute(`
      DESCRIBE payments
    `);
    paymentsColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    console.log('\n📋 users table structure:');
    const [usersColumns] = await connection.execute(`
      DESCRIBE users
    `);
    usersColumns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Error checking table structure:', error);
  }
}

checkTableStructure();

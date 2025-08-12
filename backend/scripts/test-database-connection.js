require('dotenv').config();
const { pool } = require('../config/database');

async function testDatabaseConnection() {
  try {
    console.log('🧪 Testing database connection...\n');
    
    const connection = await pool.getConnection();
    console.log('✅ Database connection successful!');
    
    // Test a simple query
    console.log('📋 Testing simple query...');
    const [result] = await connection.execute('SELECT 1 as test');
    console.log('✅ Simple query successful:', result);
    
    // Test if tables exist
    console.log('📋 Testing table existence...');
    const [tables] = await connection.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE()
      AND table_name IN ('users', 'students', 'student_fees', 'payments', 'classes')
    `);
    
    console.log('✅ Available tables:', tables.map(t => t.table_name));
    
    // Test if we have data
    console.log('📋 Testing data availability...');
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    const [studentCount] = await connection.execute('SELECT COUNT(*) as count FROM students');
    const [feeCount] = await connection.execute('SELECT COUNT(*) as count FROM student_fees');
    const [paymentCount] = await connection.execute('SELECT COUNT(*) as count FROM payments');
    
    console.log('📊 Data counts:');
    console.log(`  - Users: ${userCount[0].count}`);
    console.log(`  - Students: ${studentCount[0].count}`);
    console.log(`  - Student Fees: ${feeCount[0].count}`);
    console.log(`  - Payments: ${paymentCount[0].count}`);
    
    connection.release();
    console.log('\n✅ All tests passed! Database is working correctly.');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testDatabaseConnection();

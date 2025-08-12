require('dotenv').config();
const { pool } = require('../config/database');

async function testAuth() {
  try {
    console.log('🧪 Testing Authentication...\n');
    
    const connection = await pool.getConnection();
    
    // Test if we can connect to the database
    console.log('📋 Testing database connection...');
    const [result] = await connection.execute('SELECT 1 as test');
    console.log('✅ Database connection successful');
    
    // Test if the tables exist and have data
    console.log('\n📋 Testing table access...');
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE role = "admin"');
    console.log(`✅ Admin users found: ${userCount[0].count}`);
    
    if (userCount[0].count > 0) {
      const [adminUser] = await connection.execute('SELECT id, name, email, role FROM users WHERE role = "admin" LIMIT 1');
      console.log('✅ Sample admin user:', adminUser[0]);
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Auth test failed:', error);
  }
}

testAuth();

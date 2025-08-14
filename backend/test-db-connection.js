const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'school_management',
  port: 3306
};

async function testConnection() {
  try {
    console.log('🔌 Testing database connection...');
    console.log('Config:', { ...dbConfig, password: dbConfig.password ? '***' : '(empty)' });
    
    // Try to connect
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connected successfully!');
    
    // Check if tables exist
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📋 Existing tables:', tables.map(t => Object.values(t)[0]));
    
    // Check events table
    try {
      const [events] = await connection.execute('SELECT COUNT(*) as count FROM events');
      console.log('📅 Events table exists with', events[0].count, 'records');
    } catch (error) {
      console.log('❌ Events table does not exist or has issues');
    }
    
    // Check holidays table
    try {
      const [holidays] = await connection.execute('SELECT COUNT(*) as count FROM holidays');
      console.log('🎉 Holidays table exists with', holidays[0].count, 'records');
    } catch (error) {
      console.log('❌ Holidays table does not exist or has issues');
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('💡 Try updating the password in the script');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure MySQL server is running');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.log('💡 Database "school_management" does not exist');
      console.log('💡 Create it first: CREATE DATABASE school_management;');
    }
  }
}

testConnection();

const mysql = require('mysql2/promise');
const dbConfig = require('./db-config');

async function testConnection() {
  let connection;
  
  try {
    console.log('🧪 Testing MySQL connection...\n');
    console.log('📋 Connection details:', {
      host: dbConfig.host,
      user: dbConfig.user,
      port: dbConfig.port,
      database: dbConfig.database
    });
    
    // Test basic connection
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port
    });
    
    console.log('✅ Basic connection successful!');
    
    // Test if database exists
    const [databases] = await connection.execute('SHOW DATABASES');
    const dbExists = databases.some(db => db.Database === dbConfig.database);
    
    if (dbExists) {
      console.log(`✅ Database '${dbConfig.database}' exists`);
      
      // Test database access
      await connection.execute(`USE ${dbConfig.database}`);
      console.log(`✅ Can access database '${dbConfig.database}'`);
      
      // Check tables
      const [tables] = await connection.execute('SHOW TABLES');
      console.log(`📋 Found ${tables.length} tables:`, tables.map(t => Object.values(t)[0]));
      
    } else {
      console.log(`⚠️  Database '${dbConfig.database}' does not exist (will be created by setup script)`);
    }
    
    console.log('\n🎉 Connection test successful! You can now run:');
    console.log('node setup-simple-mysql.js');
    
  } catch (error) {
    console.error('❌ Connection test failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Authentication failed. Please check:');
      console.log('1. MySQL is running');
      console.log('2. Username and password in db-config.js are correct');
      console.log('3. The user has proper permissions');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Connection refused. Please check:');
      console.log('1. MySQL server is running');
      console.log('2. Host and port are correct');
    }
    
    console.log('\n📝 To fix this:');
    console.log('1. Open backend/db-config.js');
    console.log('2. Update the credentials');
    console.log('3. Run this test again');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testConnection();


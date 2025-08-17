const mysql = require('mysql2/promise');

async function quickTest() {
  const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '123456789ab..',
    database: 'school_management',
    port: 3306
  };

  try {
    console.log('🔌 Connecting to database...');
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Database connected');

    // Check announcements table
    const [announcements] = await connection.execute('SELECT * FROM announcements');
    console.log(`📊 Total announcements: ${announcements.length}`);
    
    if (announcements.length > 0) {
      console.log('📝 First announcement:', announcements[0]);
    }

    // Check users table
    const [users] = await connection.execute('SELECT id, name, email, role FROM users');
    console.log(`👥 Total users: ${users.length}`);
    
    if (users.length > 0) {
      console.log('👤 First user:', users[0]);
    }

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

quickTest();

const mysql = require('mysql2/promise');

// Test database connection and announcements
async function testAnnouncements() {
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
    console.log('✅ Database connected successfully');

    // Test announcements table
    console.log('\n📋 Testing announcements table...');
    const [announcements] = await connection.execute('SELECT * FROM announcements LIMIT 5');
    console.log('📊 Found announcements:', announcements.length);
    
    if (announcements.length > 0) {
      console.log('📝 Sample announcement:', announcements[0]);
    }

    // Test users table
    console.log('\n👥 Testing users table...');
    const [users] = await connection.execute('SELECT id, name, email, role FROM users LIMIT 5');
    console.log('👤 Found users:', users.length);
    
    if (users.length > 0) {
      console.log('👤 Sample user:', users[0]);
    }

    // Test specific teacher announcements
    console.log('\n🔍 Testing teacher announcements...');
    const [teacherAnnouncements] = await connection.execute(`
      SELECT 
        a.id,
        a.title,
        a.content,
        a.type,
        a.target_audience,
        a.class_id,
        a.created_by,
        a.created_at,
        c.name as class_name,
        c.grade,
        u.name as created_by_name
      FROM announcements a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.created_by = 1
      ORDER BY a.created_at DESC
      LIMIT 5
    `);
    
    console.log('📚 Teacher announcements:', teacherAnnouncements.length);
    if (teacherAnnouncements.length > 0) {
      console.log('📝 Sample teacher announcement:', teacherAnnouncements[0]);
    }

    await connection.end();
    console.log('\n✅ Test completed successfully');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAnnouncements();

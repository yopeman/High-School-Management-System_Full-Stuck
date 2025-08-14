const mysql = require('mysql2/promise');

async function testNotifications() {
  let connection;
  
  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'school_management'
    });

    console.log('✅ Connected to database');

    // Check if notifications table exists
    const [tables] = await connection.execute('SHOW TABLES LIKE "notifications"');
    if (tables.length === 0) {
      console.log('❌ Notifications table does not exist');
      return;
    }
    console.log('✅ Notifications table exists');

    // Check notifications table structure
    const [columns] = await connection.execute('DESCRIBE notifications');
    console.log('📋 Notifications table structure:');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });

    // Check if there are any notifications
    const [notifications] = await connection.execute('SELECT COUNT(*) as count FROM notifications');
    console.log(`📱 Total notifications in database: ${notifications[0].count}`);

    if (notifications[0].count > 0) {
      const [recentNotifications] = await connection.execute(`
        SELECT * FROM notifications 
        ORDER BY created_at DESC 
        LIMIT 5
      `);
      console.log('📋 Recent notifications:');
      recentNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ID: ${notification.id}, Title: ${notification.title}, User: ${notification.user_id}, Type: ${notification.type}, Read: ${notification.read_status}`);
      });
    }

    // Check users table for parents
    const [users] = await connection.execute('SELECT id, name, role FROM users WHERE role = "parent" LIMIT 5');
    console.log(`👥 Parents found: ${users.length}`);
    users.forEach(user => {
      console.log(`  - ID: ${user.id}, Name: ${user.name}, Role: ${user.role}`);
    });

    // Check announcements table
    const [announcements] = await connection.execute('SELECT COUNT(*) as count FROM announcements');
    console.log(`📢 Total announcements in database: ${announcements[0].count}`);

    if (announcements[0].count > 0) {
      const [recentAnnouncements] = await connection.execute(`
        SELECT * FROM announcements 
        ORDER BY created_at DESC 
        LIMIT 3
      `);
      console.log('📋 Recent announcements:');
      recentAnnouncements.forEach((announcement, index) => {
        console.log(`  ${index + 1}. ID: ${announcement.id}, Title: ${announcement.title}, Audience: ${announcement.target_audience}, Type: ${announcement.type}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Load environment variables
require('dotenv').config();

// Run the test
testNotifications();


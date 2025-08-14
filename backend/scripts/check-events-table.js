const { pool } = require('../config/database');

async function checkEventsTable() {
  try {
    console.log('🔍 Checking if events table exists...');
    
    const connection = await pool.getConnection();
    
    // Check if events table exists
    const [tables] = await connection.execute(`
      SHOW TABLES LIKE 'events'
    `);
    
    if (tables.length === 0) {
      console.log('❌ Events table does not exist. Creating it...');
      
      // Create events table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS events (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          type VARCHAR(100) NOT NULL,
          date DATE NOT NULL,
          time VARCHAR(100) NOT NULL,
          location VARCHAR(255) NOT NULL,
          attendees TEXT,
          description TEXT,
          priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
          created_by INT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      
      console.log('✅ Events table created successfully');
    } else {
      console.log('✅ Events table already exists');
    }
    
    // Check if holidays table exists
    const [holidayTables] = await connection.execute(`
      SHOW TABLES LIKE 'holidays'
    `);
    
    if (holidayTables.length === 0) {
      console.log('❌ Holidays table does not exist. Creating it...');
      
      // Create holidays table
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS holidays (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          date DATE NOT NULL,
          type VARCHAR(100) NOT NULL,
          description TEXT,
          created_by INT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      
      console.log('✅ Holidays table created successfully');
    } else {
      console.log('✅ Holidays table already exists');
    }
    
    // Test inserting a sample event
    console.log('🧪 Testing event insertion...');
    try {
      await connection.execute(`
        INSERT INTO events (title, type, date, time, location, attendees, description, priority, created_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        'Test Event',
        'Event',
        '2024-12-25',
        '09:00 - 17:00',
        'Test Location',
        'Test Attendees',
        'Test Description',
        'medium',
        1
      ]);
      
      console.log('✅ Test event inserted successfully');
      
      // Clean up test data
      await connection.execute('DELETE FROM events WHERE title = ?', ['Test Event']);
      console.log('🧹 Test event cleaned up');
      
    } catch (insertError) {
      console.error('❌ Failed to insert test event:', insertError.message);
    }
    
    connection.release();
    console.log('🎉 Events table check completed');
    
  } catch (error) {
    console.error('❌ Error checking events table:', error.message);
  }
}

checkEventsTable();

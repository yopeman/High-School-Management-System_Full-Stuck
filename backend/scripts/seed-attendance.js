const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'school_management',
  port: process.env.DB_PORT || 3306,
};

async function seedAttendance() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database');

    // Get existing students and classes
    const [students] = await connection.execute('SELECT id FROM students LIMIT 20');
    const [classes] = await connection.execute('SELECT id FROM classes LIMIT 5');
    const [users] = await connection.execute('SELECT id FROM users WHERE role IN ("admin", "teacher") LIMIT 3');

    if (students.length === 0) {
      console.log('❌ No students found. Please run seed-core.js first.');
      return;
    }

    if (classes.length === 0) {
      console.log('❌ No classes found. Please run seed-core.js first.');
      return;
    }

    if (users.length === 0) {
      console.log('❌ No admin/teacher users found. Please run seed-core.js first.');
      return;
    }

    console.log(`📚 Found ${students.length} students, ${classes.length} classes, ${users.length} staff members`);

    // Generate attendance data for the last 30 days
    const attendanceData = [];
    const today = new Date();
    const markedBy = users[0].id; // Use first admin/teacher user

    for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);
      const dateStr = date.toISOString().split('T')[0];

      // Skip weekends (Saturday = 6, Sunday = 0)
      if (date.getDay() === 0 || date.getDay() === 6) {
        continue;
      }

      for (const student of students) {
        for (const classItem of classes) {
          // Randomly determine attendance status with realistic distribution
          const rand = Math.random();
          let status;
          
          if (rand < 0.85) {
            status = 'present'; // 85% present
          } else if (rand < 0.95) {
            status = 'absent'; // 10% absent
          } else {
            status = 'late'; // 5% late
          }

          // Add some notes for absences
          let notes = null;
          if (status === 'absent') {
            const absenceReasons = [
              'Illness',
              'Family emergency',
              'Medical appointment',
              'No reason provided',
              'Transportation issue'
            ];
            notes = absenceReasons[Math.floor(Math.random() * absenceReasons.length)];
          } else if (status === 'late') {
            const lateReasons = [
              'Traffic delay',
              'Overslept',
              'Transportation issue',
              'Family emergency'
            ];
            notes = lateReasons[Math.floor(Math.random() * lateReasons.length)];
          }

          attendanceData.push([
            student.id,
            classItem.id,
            dateStr,
            status,
            notes,
            markedBy
          ]);
        }
      }
    }

    console.log(`📊 Generated ${attendanceData.length} attendance records`);

    // Insert attendance data
    const insertQuery = `
      INSERT INTO attendance (student_id, class_id, date, status, notes, marked_by) 
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        status = VALUES(status),
        notes = VALUES(notes),
        updated_at = CURRENT_TIMESTAMP
    `;

    let insertedCount = 0;
    for (const record of attendanceData) {
      try {
        await connection.execute(insertQuery, record);
        insertedCount++;
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          // Skip duplicate entries (same student, class, date)
          continue;
        }
        console.error('Error inserting attendance record:', error.message);
      }
    }

    console.log(`✅ Successfully inserted/updated ${insertedCount} attendance records`);

    // Verify the data
    const [totalAttendance] = await connection.execute('SELECT COUNT(*) as total FROM attendance');
    const [todayAttendance] = await connection.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance 
      WHERE date = CURDATE()
    `);

    console.log(`📈 Total attendance records: ${totalAttendance[0].total}`);
    if (todayAttendance[0].total > 0) {
      console.log(`📅 Today's attendance:`);
      console.log(`   Present: ${todayAttendance[0].present}`);
      console.log(`   Absent: ${todayAttendance[0].absent}`);
      console.log(`   Late: ${todayAttendance[0].late}`);
    }

  } catch (error) {
    console.error('❌ Error seeding attendance:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seed function
seedAttendance()
  .then(() => {
    console.log('🎯 Attendance seeding completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Attendance seeding failed:', error);
    process.exit(1);
  });

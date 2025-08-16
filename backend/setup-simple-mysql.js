const mysql = require('mysql2/promise');
const dbConfig = require('./db-config');

async function setupSimpleDatabase() {
  let connection;
  
  try {
    console.log('🚀 Setting up simple MySQL database...\n');
    console.log('📋 Using database config:', { 
      host: dbConfig.host, 
      user: dbConfig.user, 
      database: dbConfig.database, 
      port: dbConfig.port 
    });
    
    // First connect without database to create it
    const { host, user, password, port } = dbConfig;
    connection = await mysql.createConnection({ host, user, password, port });
    
    // Create database if it doesn't exist
    await connection.execute('CREATE DATABASE IF NOT EXISTS school_management');
    console.log('✅ Database created/connected');
    
    // Use the database
    await connection.execute('USE school_management');
    
    // Create simple tables
    console.log('\n📋 Creating tables...');
    
    // Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'teacher', 'parent', 'student') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Teachers table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS teachers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        employee_id VARCHAR(50) UNIQUE NOT NULL,
        subject VARCHAR(100),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Classes table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS classes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        grade VARCHAR(20) NOT NULL,
        teacher_id INT,
        FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL
      )
    `);
    
    // Students table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        class_id INT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
      )
    `);
    
    // Assignments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS assignments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        class_id INT,
        created_by INT,
        due_date DATE,
        max_score INT DEFAULT 100,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Assignment submissions table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS assignment_submissions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        assignment_id INT,
        student_id INT,
        grade INT,
        submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);
    
    // Attendance table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS attendance (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT,
        class_id INT,
        date DATE,
        status ENUM('present', 'absent', 'late') DEFAULT 'present',
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✅ Tables created successfully');
    
    // Insert minimal sample data
    console.log('\n📝 Inserting sample data...');
    
    // Insert users
    const [userResult] = await connection.execute(`
      INSERT INTO users (name, email, password, role) VALUES 
      ('John Smith', 'john.smith@school.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'teacher'),
      ('Sarah Johnson', 'sarah.johnson@school.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'teacher'),
      ('Admin User', 'admin@school.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'admin'),
      ('Alex Student', 'alex@student.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'student'),
      ('Emma Student', 'emma@student.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'student'),
      ('James Student', 'james@student.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'student')
      ON DUPLICATE KEY UPDATE name = VALUES(name)
    `);
    
    // Get user IDs
    const [users] = await connection.execute('SELECT id, name, role FROM users');
    const johnSmith = users.find(u => u.name === 'John Smith');
    const sarahJohnson = users.find(u => u.name === 'Sarah Johnson');
    const alexStudent = users.find(u => u.name === 'Alex Student');
    const emmaStudent = users.find(u => u.name === 'Emma Student');
    const jamesStudent = users.find(u => u.name === 'James Student');
    
    // Insert teachers
    await connection.execute(`
      INSERT INTO teachers (user_id, employee_id, subject) VALUES 
      (?, 'EMP001', 'Mathematics'),
      (?, 'EMP002', 'Science')
      ON DUPLICATE KEY UPDATE subject = VALUES(subject)
    `, [johnSmith.id, sarahJohnson.id]);
    
    // Get teacher IDs
    const [teachers] = await connection.execute('SELECT id, user_id FROM teachers');
    const johnTeacher = teachers.find(t => t.user_id === johnSmith.id);
    const sarahTeacher = teachers.find(t => t.user_id === sarahJohnson.id);
    
    // Insert classes
    await connection.execute(`
      INSERT INTO classes (name, grade, teacher_id) VALUES 
      ('A', 'Grade 10', ?),
      ('B', 'Grade 10', ?)
      ON DUPLICATE KEY UPDATE teacher_id = VALUES(teacher_id)
    `, [johnTeacher.id, sarahTeacher.id]);
    
    // Get class IDs
    const [classes] = await connection.execute('SELECT id, name, grade FROM classes');
    const grade10A = classes.find(c => c.name === 'A' && c.grade === 'Grade 10');
    const grade10B = classes.find(c => c.name === 'B' && c.grade === 'Grade 10');
    
    // Insert students
    await connection.execute(`
      INSERT INTO students (user_id, class_id) VALUES 
      (?, ?),
      (?, ?),
      (?, ?)
      ON DUPLICATE KEY UPDATE class_id = VALUES(class_id)
    `, [alexStudent.id, grade10A.id, emmaStudent.id, grade10A.id, jamesStudent.id, grade10B.id]);
    
    // Insert assignments
    await connection.execute(`
      INSERT INTO assignments (title, description, class_id, created_by, due_date, max_score) VALUES 
      ('Math Quiz 1', 'Basic algebra problems', ?, ?, '2025-08-20', 100),
      ('Science Lab Report', 'Chemistry experiment write-up', ?, ?, '2025-08-25', 100)
      ON DUPLICATE KEY UPDATE title = VALUES(title)
    `, [grade10A.id, johnSmith.id, grade10B.id, sarahJohnson.id]);
    
    // Insert assignment submissions
    await connection.execute(`
      INSERT INTO assignment_submissions (assignment_id, student_id, grade) VALUES 
      (1, ?, 85),
      (1, ?, 92),
      (2, ?, 78)
      ON DUPLICATE KEY UPDATE grade = VALUES(grade)
    `, [alexStudent.id, emmaStudent.id, jamesStudent.id]);
    
    // Insert attendance records
    const today = new Date().toISOString().split('T')[0];
    await connection.execute(`
      INSERT INTO attendance (student_id, class_id, date, status) VALUES 
      (?, ?, ?, 'present'),
      (?, ?, ?, 'present'),
      (?, ?, ?, 'present')
      ON DUPLICATE KEY UPDATE status = VALUES(status)
    `, [alexStudent.id, grade10A.id, today, emmaStudent.id, grade10A.id, today, jamesStudent.id, grade10B.id, today]);
    
    console.log('✅ Sample data inserted successfully');
    
    // Test the teacher dashboard queries
    console.log('\n🧪 Testing teacher dashboard queries...');
    
    const [teacherStats] = await connection.execute(`
      SELECT 
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT c.id) as total_classes,
        COUNT(CASE WHEN sub.grade IS NULL THEN 1 END) as pending_grades,
        COUNT(CASE WHEN sub.submitted_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as new_submissions
      FROM teachers t
      LEFT JOIN classes c ON t.id = c.teacher_id
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN assignment_submissions sub ON s.id = sub.student_id
      WHERE t.id = ?
    `, [johnTeacher.id]);
    
    console.log('📊 Teacher Dashboard Stats:', teacherStats[0]);
    
    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Sample Data Summary:');
    console.log('- 2 Teachers (John Smith - Math, Sarah Johnson - Science)');
    console.log('- 2 Classes (Grade 10A, Grade 10B)');
    console.log('- 3 Students (Alex, Emma, James)');
    console.log('- 2 Assignments with submissions');
    console.log('- Attendance records for today');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.log('\n💡 Database connection failed. Please check:');
      console.log('1. MySQL is running');
      console.log('2. Username and password are correct');
      console.log('3. Update the db-config.js file with your MySQL credentials');
      console.log('\n📝 To fix this:');
      console.log('1. Open backend/db-config.js');
      console.log('2. Update the user and password fields');
      console.log('3. Run this script again');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupSimpleDatabase();

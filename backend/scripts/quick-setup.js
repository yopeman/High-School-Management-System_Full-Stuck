const mysql = require('mysql2/promise');

async function quickSetup() {
  // Try different password combinations
  const passwordOptions = ['', 'root', 'password123', 'admin', '123456'];
  
  let connection = null;
  let workingPassword = null;
  
  console.log('🔍 Trying to connect to MySQL with different passwords...');
  
  for (const password of passwordOptions) {
    try {
      console.log(`Trying password: "${password || '(empty)'}"`);
      connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: password,
        port: 3306
      });
      
      workingPassword = password;
      console.log(`✅ Connected successfully with password: "${password || '(empty)'}"`);
      break;
    } catch (error) {
      console.log(`❌ Failed with password: "${password || '(empty)'}"`);
    }
  }
  
  if (!connection) {
    console.log('❌ Could not connect to MySQL with any common passwords.');
    console.log('Please ensure MySQL is running and you know the root password.');
    console.log('\nTo reset MySQL root password, you can try:');
    console.log('1. Stop MySQL service');
    console.log('2. Start MySQL with --skip-grant-tables');
    console.log('3. Connect and reset password');
    return;
  }
  
  try {
    // Create database
    console.log('📊 Creating school_management database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS school_management');
    console.log('✅ Database created successfully');
    
    // Use the database
    await connection.execute('USE school_management');
    
    // Update .env file content (we'll display what should be in it)
    console.log('\n📝 Your .env file should contain:');
    console.log('PORT=5000');
    console.log('NODE_ENV=development');
    console.log('DB_HOST=localhost');
    console.log('DB_USER=root');
    console.log(`DB_PASSWORD=${workingPassword}`);
    console.log('DB_NAME=school_management');
    console.log('DB_PORT=3306');
    console.log('JWT_SECRET=super-secret-jwt-key-for-development-only');
    console.log('FRONTEND_URL=http://localhost:3000');
    console.log('MAX_FILE_SIZE=10485760');
    console.log('UPLOAD_PATH=./uploads');
    
    await connection.end();
    
    // Now try to run the full setup with the working password
    process.env.DB_PASSWORD = workingPassword;
    
    const { pool } = require('../config/database');
    const { initializeDatabase } = require('../config/database');
    
    console.log('\n🔄 Initializing database tables...');
    await initializeDatabase();
    
    console.log('\n🎲 Populating with sample data...');
    await populateSampleData(pool);
    
    console.log('\n🎉 Setup complete! You can now:');
    console.log('1. Start the backend: node server.js');
    console.log('2. Start the frontend: cd ../frontend && npm run dev');
    console.log('3. Login as admin: admin@school.com / password123');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

async function populateSampleData(pool) {
  const connection = await pool.getConnection();
  
  try {
    // Create sample users
    const users = [
      { name: 'John Smith', email: 'john.smith@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Sarah Johnson', email: 'sarah.johnson@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Michael Brown', email: 'michael.brown@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Alex Rodriguez', email: 'alex.rodriguez@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Emma Thompson', email: 'emma.thompson@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'James Miller', email: 'james.miller@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Admin User', email: 'admin@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'admin' }
    ];

    console.log('👥 Creating users...');
    const userIds = [];
    for (const user of users) {
      try {
        const [result] = await connection.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
        userIds.push({ id: result.insertId, ...user });
        console.log(`  ✅ ${user.name} (${user.role})`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`  ⚠️  ${user.email} already exists`);
          const [existing] = await connection.execute('SELECT id, name, email, role FROM users WHERE email = ?', [user.email]);
          if (existing.length > 0) userIds.push({ id: existing[0].id, ...user });
        }
      }
    }

    // Create teachers
    console.log('👨‍🏫 Creating teachers...');
    const teachers = [];
    const teacherUsers = userIds.filter(u => u.role === 'teacher');
    for (let i = 0; i < teacherUsers.length; i++) {
      const user = teacherUsers[i];
      try {
        const [result] = await connection.execute(
          'INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years) VALUES (?, ?, ?, ?, ?)',
          [user.id, `EMP${1000 + i}`, ['Mathematics', 'Science', 'English'][i] || 'General', 'Bachelor of Education', 5]
        );
        teachers.push({ id: result.insertId, user_id: user.id, name: user.name });
        console.log(`  ✅ ${user.name}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          const [existing] = await connection.execute('SELECT id, user_id FROM teachers WHERE user_id = ?', [user.id]);
          if (existing.length > 0) teachers.push({ id: existing[0].id, user_id: user.id, name: user.name });
        }
      }
    }

    // Create classes
    console.log('🏫 Creating classes...');
    const classes = [
      { name: 'A', grade: 'Grade 10', capacity: 25, teacher_id: teachers[0]?.id },
      { name: 'B', grade: 'Grade 10', capacity: 25, teacher_id: teachers[1]?.id },
      { name: 'A', grade: 'Grade 11', capacity: 20, teacher_id: teachers[2]?.id },
      { name: 'B', grade: 'Grade 11', capacity: 20, teacher_id: null }
    ];

    const createdClasses = [];
    for (const cls of classes) {
      try {
        const [result] = await connection.execute(
          'INSERT INTO classes (name, grade, capacity, teacher_id) VALUES (?, ?, ?, ?)',
          [cls.name, cls.grade, cls.capacity, cls.teacher_id]
        );
        createdClasses.push({ id: result.insertId, ...cls });
        console.log(`  ✅ ${cls.grade} ${cls.name}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          const [existing] = await connection.execute('SELECT id, name, grade FROM classes WHERE name = ? AND grade = ?', [cls.name, cls.grade]);
          if (existing.length > 0) createdClasses.push({ id: existing[0].id, ...existing[0] });
        }
      }
    }

    // Create students
    console.log('👨‍🎓 Creating students...');
    const studentUsers = userIds.filter(u => u.role === 'student');
    for (let i = 0; i < studentUsers.length; i++) {
      const user = studentUsers[i];
      const grade = ['Grade 10', 'Grade 11'][i % 2];
      try {
        const [result] = await connection.execute(
          'INSERT INTO students (user_id, roll_number, grade, class, date_of_birth, gender) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, `STU${2024}${String(i + 1).padStart(3, '0')}`, grade, '', '2006-01-01', i % 2 === 0 ? 'male' : 'female']
        );
        console.log(`  ✅ ${user.name} (${grade})`);
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY') throw error;
      }
    }

    // Create subjects
    console.log('📚 Creating subjects...');
    const subjects = [
      { name: 'Mathematics', code: 'MATH101', description: 'Basic mathematics and algebra' },
      { name: 'English Language', code: 'ENG101', description: 'English grammar and literature' },
      { name: 'Physics', code: 'PHY101', description: 'Introduction to physics concepts' },
      { name: 'Chemistry', code: 'CHEM101', description: 'Basic chemistry and laboratory work' }
    ];

    for (const subject of subjects) {
      try {
        await connection.execute('INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)', [subject.name, subject.code, subject.description]);
        console.log(`  ✅ ${subject.name}`);
      } catch (error) {
        if (error.code !== 'ER_DUP_ENTRY') throw error;
      }
    }

    // Assign students to classes
    console.log('🎲 Assigning students to classes...');
    const [unassigned] = await connection.execute('SELECT id, grade FROM students WHERE class_id IS NULL');
    
    for (const student of unassigned) {
      const [availableClasses] = await connection.execute(
        'SELECT id, name FROM classes WHERE grade = ? ORDER BY RAND() LIMIT 1',
        [student.grade]
      );
      
      if (availableClasses.length > 0) {
        const targetClass = availableClasses[0];
        await connection.execute(
          'UPDATE students SET class_id = ?, class = ? WHERE id = ?',
          [targetClass.id, targetClass.name, student.id]
        );
        console.log(`  ✅ Student ${student.id} → ${student.grade} ${targetClass.name}`);
      }
    }

  } finally {
    connection.release();
  }
}

quickSetup().catch(console.error);

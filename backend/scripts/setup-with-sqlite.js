const { pool, testConnection, initializeDatabase } = require('../config/database-sqlite');

async function setupWithSQLite() {
  try {
    console.log('🚀 Setting up School Management System with SQLite...');
    
    // Test connection
    await testConnection();
    
    // Initialize database tables
    await initializeDatabase();
    
    console.log('🎲 Populating with sample data...');
    await populateSampleData();
    
    console.log('\n🎉 Setup complete! You can now:');
    console.log('1. Start the backend: node server-sqlite.js');
    console.log('2. Start the frontend: cd ../frontend && npm run dev');
    console.log('3. Login as admin: admin@school.com / password123');
    console.log('\n📊 Database contains:');
    console.log('   - 3 Teachers (John Smith, Sarah Johnson, Michael Brown)');
    console.log('   - 4 Classes (Grade 10A, 10B, Grade 11A, 11B)');
    console.log('   - 6 Students randomly assigned to classes');
    console.log('   - 4 Subjects (Math, English, Physics, Chemistry)');
    console.log('   - 1 Admin user for login');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

async function populateSampleData() {
  try {
    // Create sample users
    const users = [
      { name: 'John Smith', email: 'john.smith@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Sarah Johnson', email: 'sarah.johnson@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Michael Brown', email: 'michael.brown@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Alex Rodriguez', email: 'alex.rodriguez@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Emma Thompson', email: 'emma.thompson@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'James Miller', email: 'james.miller@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Sophie Garcia', email: 'sophie.garcia@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Oliver Martinez', email: 'oliver.martinez@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Ava Taylor', email: 'ava.taylor@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Admin User', email: 'admin@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'admin' }
    ];

    console.log('👥 Creating users...');
    const userIds = [];
    for (const user of users) {
      try {
        const [result] = await pool.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
        userIds.push({ id: result.insertId, ...user });
        console.log(`  ✅ ${user.name} (${user.role})`);
      } catch (error) {
        // If user already exists, try to get their ID
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`  ⚠️  ${user.email} already exists`);
          try {
            const [existing] = await pool.execute('SELECT id, name, email, role FROM users WHERE email = ?', [user.email]);
            if (existing.length > 0) {
              userIds.push({ id: existing[0].id, ...user });
            }
          } catch (e) {
            console.log(`  ❌ Error getting existing user: ${user.email}`);
          }
        } else {
          console.log(`  ❌ Error creating user ${user.name}:`, error.message);
        }
      }
    }

    // Create teachers
    console.log('👨‍🏫 Creating teachers...');
    const teachers = [];
    const teacherUsers = userIds.filter(u => u.role === 'teacher');
    const subjects = ['Mathematics', 'Science', 'English'];
    
    for (let i = 0; i < teacherUsers.length; i++) {
      const user = teacherUsers[i];
      try {
        const [result] = await pool.execute(
          'INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years) VALUES (?, ?, ?, ?, ?)',
          [user.id, `EMP${1000 + i}`, subjects[i] || 'General', 'Bachelor of Education', Math.floor(Math.random() * 10) + 2]
        );
        teachers.push({ id: result.insertId, user_id: user.id, name: user.name });
        console.log(`  ✅ ${user.name} - ${subjects[i] || 'General'}`);
      } catch (error) {
        if (error.message.includes('UNIQUE constraint failed')) {
          console.log(`  ⚠️  Teacher for ${user.name} already exists`);
          try {
            const [existing] = await pool.execute('SELECT id, user_id FROM teachers WHERE user_id = ?', [user.id]);
            if (existing.length > 0) {
              teachers.push({ id: existing[0].id, user_id: user.id, name: user.name });
            }
          } catch (e) {
            console.log(`  ❌ Error getting existing teacher: ${user.name}`);
          }
        } else {
          console.log(`  ❌ Error creating teacher ${user.name}:`, error.message);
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
        const [result] = await pool.execute(
          'INSERT INTO classes (name, grade, capacity, teacher_id) VALUES (?, ?, ?, ?)',
          [cls.name, cls.grade, cls.capacity, cls.teacher_id]
        );
        createdClasses.push({ id: result.insertId, ...cls });
        const teacherName = teachers.find(t => t.id === cls.teacher_id)?.name || 'Unassigned';
        console.log(`  ✅ ${cls.grade} ${cls.name} (Teacher: ${teacherName})`);
      } catch (error) {
        console.log(`  ❌ Error creating class ${cls.grade} ${cls.name}:`, error.message);
      }
    }

    // Create students
    console.log('👨‍🎓 Creating students...');
    const studentUsers = userIds.filter(u => u.role === 'student');
    const grades = ['Grade 10', 'Grade 11'];
    
    for (let i = 0; i < studentUsers.length; i++) {
      const user = studentUsers[i];
      const grade = grades[i % grades.length];
      
      try {
        const [result] = await pool.execute(
          'INSERT INTO students (user_id, roll_number, grade, class, date_of_birth, gender) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, `STU${2024}${String(i + 1).padStart(3, '0')}`, grade, '', '2006-01-01', i % 2 === 0 ? 'male' : 'female']
        );
        console.log(`  ✅ ${user.name} (${grade}, Roll: STU${2024}${String(i + 1).padStart(3, '0')})`);
      } catch (error) {
        if (!error.message.includes('UNIQUE constraint failed')) {
          console.log(`  ❌ Error creating student ${user.name}:`, error.message);
        }
      }
    }

    // Create subjects
    console.log('📚 Creating subjects...');
    const subjectList = [
      { name: 'Mathematics', code: 'MATH101', description: 'Basic mathematics and algebra' },
      { name: 'English Language', code: 'ENG101', description: 'English grammar and literature' },
      { name: 'Physics', code: 'PHY101', description: 'Introduction to physics concepts' },
      { name: 'Chemistry', code: 'CHEM101', description: 'Basic chemistry and laboratory work' }
    ];

    for (const subject of subjectList) {
      try {
        await pool.execute(
          'INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)',
          [subject.name, subject.code, subject.description]
        );
        console.log(`  ✅ ${subject.name} (${subject.code})`);
      } catch (error) {
        if (!error.message.includes('UNIQUE constraint failed')) {
          console.log(`  ❌ Error creating subject ${subject.name}:`, error.message);
        }
      }
    }

    // Randomly assign students to classes
    console.log('🎲 Randomly assigning students to classes...');
    const [unassignedStudents] = await pool.execute(`
      SELECT s.id, s.grade, s.roll_number, u.name
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.class_id IS NULL
    `);

    if (unassignedStudents.length > 0) {
      let totalAssigned = 0;
      
      // Group students by grade
      const studentsByGrade = {};
      unassignedStudents.forEach(student => {
        if (!studentsByGrade[student.grade]) {
          studentsByGrade[student.grade] = [];
        }
        studentsByGrade[student.grade].push(student);
      });

      // Process each grade
      for (const [grade, students] of Object.entries(studentsByGrade)) {
        // Get available classes for this grade
        const [availableClasses] = await pool.execute(`
          SELECT c.id, c.name, c.capacity,
                 COUNT(s.id) as current_students
          FROM classes c
          LEFT JOIN students s ON c.id = s.class_id
          WHERE c.grade = ?
          GROUP BY c.id, c.name, c.capacity
        `, [grade]);

        if (availableClasses.length === 0) {
          console.log(`    ⚠️  No classes found for ${grade}`);
          continue;
        }

        // Shuffle students for random assignment
        const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
        
        let classIndex = 0;
        for (const student of shuffledStudents) {
          if (classIndex >= availableClasses.length) classIndex = 0;
          
          const targetClass = availableClasses[classIndex];
          
          // Assign student to class
          await pool.execute(`
            UPDATE students 
            SET class_id = ?, class = ?
            WHERE id = ?
          `, [targetClass.id, targetClass.name, student.id]);
          
          console.log(`    ✅ ${student.name} → ${grade} ${targetClass.name}`);
          totalAssigned++;
          
          // Move to next class for even distribution
          classIndex++;
        }
      }
      
      console.log(`🎉 Successfully assigned ${totalAssigned} students to classes`);
    }

    // Show final summary
    const [summary] = await pool.execute(`
      SELECT 
        c.grade,
        c.name as class_name,
        c.capacity,
        COUNT(s.id) as assigned_students,
        u.name as teacher_name
      FROM classes c
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      GROUP BY c.id, c.grade, c.name, c.capacity, u.name
      ORDER BY c.grade, c.name
    `);

    console.log('\n📊 Final Class Summary:');
    console.log('Grade      | Class | Students/Capacity | Teacher');
    console.log('-----------|-------|-------------------|--------');
    summary.forEach(row => {
      const teacher = row.teacher_name || 'Not assigned';
      const gradeStr = String(row.grade || '').padEnd(10);
      const classStr = String(row.class_name || '').padEnd(5);
      const studentsStr = `${row.assigned_students}/${row.capacity}`.padEnd(17);
      console.log(`${gradeStr} | ${classStr} | ${studentsStr} | ${teacher}`);
    });

  } catch (error) {
    console.error('❌ Sample data population failed:', error.message);
    throw error;
  }
}

// Run the setup
setupWithSQLite();

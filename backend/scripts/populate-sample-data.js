const { pool } = require('../config/database');

async function populateSampleData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔄 Starting sample data population...');
    
    // Create sample users first
    const users = [
      { name: 'John Smith', email: 'john.smith@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Sarah Johnson', email: 'sarah.johnson@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Michael Brown', email: 'michael.brown@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Emily Davis', email: 'emily.davis@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'David Wilson', email: 'david.wilson@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      { name: 'Lisa Anderson', email: 'lisa.anderson@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'teacher' },
      // Students
      { name: 'Alex Rodriguez', email: 'alex.rodriguez@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Emma Thompson', email: 'emma.thompson@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'James Miller', email: 'james.miller@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Sophie Garcia', email: 'sophie.garcia@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Oliver Martinez', email: 'oliver.martinez@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Ava Taylor', email: 'ava.taylor@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Lucas Wilson', email: 'lucas.wilson@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Isabella Lee', email: 'isabella.lee@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Ethan Anderson', email: 'ethan.anderson@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      { name: 'Mia White', email: 'mia.white@student.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'student' },
      // Admin
      { name: 'Admin User', email: 'admin@school.com', password: '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', role: 'admin' }
    ];

    console.log('📝 Creating users...');
    const userIds = [];
    for (const user of users) {
      try {
        const [result] = await connection.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
        userIds.push({ id: result.insertId, ...user });
        console.log(`✅ Created user: ${user.name} (${user.role})`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  User ${user.email} already exists, skipping...`);
          const [existing] = await connection.execute(
            'SELECT id, name, email, role FROM users WHERE email = ?',
            [user.email]
          );
          if (existing.length > 0) {
            userIds.push({ id: existing[0].id, ...user });
          }
        } else {
          throw error;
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
          [user.id, `EMP${1000 + i}`, ['Mathematics', 'Science', 'English', 'Physics', 'Chemistry', 'Biology'][i], 'Bachelor of Education', Math.floor(Math.random() * 15) + 1]
        );
        teachers.push({ id: result.insertId, user_id: user.id, name: user.name });
        console.log(`✅ Created teacher: ${user.name}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  Teacher for ${user.name} already exists, skipping...`);
          const [existing] = await connection.execute(
            'SELECT id, user_id FROM teachers WHERE user_id = ?',
            [user.id]
          );
          if (existing.length > 0) {
            teachers.push({ id: existing[0].id, user_id: user.id, name: user.name });
          }
        } else {
          throw error;
        }
      }
    }

    // Create classes
    console.log('🏫 Creating classes...');
    const classes = [
      { name: 'A', grade: 'Grade 9', capacity: 30, teacher_id: teachers[0]?.id },
      { name: 'B', grade: 'Grade 9', capacity: 30, teacher_id: teachers[1]?.id },
      { name: 'A', grade: 'Grade 10', capacity: 25, teacher_id: teachers[2]?.id },
      { name: 'B', grade: 'Grade 10', capacity: 25, teacher_id: teachers[3]?.id },
      { name: 'A', grade: 'Grade 11', capacity: 20, teacher_id: teachers[4]?.id },
      { name: 'B', grade: 'Grade 11', capacity: 20, teacher_id: teachers[5]?.id },
      { name: 'A', grade: 'Grade 12', capacity: 18, teacher_id: null },
      { name: 'B', grade: 'Grade 12', capacity: 18, teacher_id: null }
    ];

    const createdClasses = [];
    for (const cls of classes) {
      try {
        const [result] = await connection.execute(
          'INSERT INTO classes (name, grade, capacity, teacher_id) VALUES (?, ?, ?, ?)',
          [cls.name, cls.grade, cls.capacity, cls.teacher_id]
        );
        createdClasses.push({ id: result.insertId, ...cls });
        console.log(`✅ Created class: ${cls.grade} ${cls.name}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  Class ${cls.grade} ${cls.name} already exists, skipping...`);
          const [existing] = await connection.execute(
            'SELECT id, name, grade, capacity, teacher_id FROM classes WHERE name = ? AND grade = ?',
            [cls.name, cls.grade]
          );
          if (existing.length > 0) {
            createdClasses.push({ id: existing[0].id, ...existing[0] });
          }
        } else {
          throw error;
        }
      }
    }

    // Create students
    console.log('👨‍🎓 Creating students...');
    const studentUsers = userIds.filter(u => u.role === 'student');
    const grades = ['Grade 9', 'Grade 10', 'Grade 11'];
    
    for (let i = 0; i < studentUsers.length; i++) {
      const user = studentUsers[i];
      const grade = grades[i % grades.length];
      
      try {
        const [result] = await connection.execute(
          'INSERT INTO students (user_id, roll_number, grade, class, date_of_birth, gender) VALUES (?, ?, ?, ?, ?, ?)',
          [user.id, `STU${2024}${String(i + 1).padStart(3, '0')}`, grade, '', '2006-01-01', i % 2 === 0 ? 'male' : 'female']
        );
        console.log(`✅ Created student: ${user.name} (${grade})`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  Student ${user.name} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    // Create subjects
    console.log('📚 Creating subjects...');
    const subjects = [
      { name: 'Mathematics', code: 'MATH101', description: 'Basic mathematics and algebra' },
      { name: 'English Language', code: 'ENG101', description: 'English grammar, literature and writing' },
      { name: 'Physics', code: 'PHY101', description: 'Introduction to physics concepts' },
      { name: 'Chemistry', code: 'CHEM101', description: 'Basic chemistry and laboratory work' },
      { name: 'Biology', code: 'BIO101', description: 'Introduction to biological sciences' },
      { name: 'History', code: 'HIST101', description: 'World history and civilizations' },
      { name: 'Geography', code: 'GEO101', description: 'Physical and human geography' },
      { name: 'Computer Science', code: 'CS101', description: 'Programming and computer basics' }
    ];

    for (const subject of subjects) {
      try {
        await connection.execute(
          'INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)',
          [subject.name, subject.code, subject.description]
        );
        console.log(`✅ Created subject: ${subject.name}`);
      } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`⚠️  Subject ${subject.name} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }

    // Now randomly assign students to classes
    console.log('🎲 Randomly assigning students to classes...');
    
    const [unassignedStudents] = await connection.execute(`
      SELECT s.id, s.grade, s.roll_number, u.name
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.class_id IS NULL
    `);

    if (unassignedStudents.length > 0) {
      // Group students by grade
      const studentsByGrade = {};
      unassignedStudents.forEach(student => {
        if (!studentsByGrade[student.grade]) {
          studentsByGrade[student.grade] = [];
        }
        studentsByGrade[student.grade].push(student);
      });

      let totalAssigned = 0;
      
      // Process each grade
      for (const [grade, students] of Object.entries(studentsByGrade)) {
        // Get available classes for this grade
        const [availableClasses] = await connection.execute(`
          SELECT c.id, c.name, c.capacity,
                 COUNT(s.id) as current_students
          FROM classes c
          LEFT JOIN students s ON c.id = s.class_id
          WHERE c.grade = ?
          GROUP BY c.id, c.name, c.capacity
          HAVING current_students < c.capacity
          ORDER BY current_students ASC
        `, [grade]);

        if (availableClasses.length === 0) {
          console.log(`⚠️  No available classes found for ${grade}`);
          continue;
        }

        // Shuffle students for random assignment
        const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
        
        let classIndex = 0;
        for (const student of shuffledStudents) {
          const targetClass = availableClasses[classIndex];
          
          // Check if class still has capacity
          const [capacityCheck] = await connection.execute(`
            SELECT COUNT(*) as current_count
            FROM students
            WHERE class_id = ?
          `, [targetClass.id]);
          
          if (capacityCheck[0].current_count >= targetClass.capacity) {
            // Move to next class
            classIndex = (classIndex + 1) % availableClasses.length;
            continue;
          }
          
          // Assign student to class
          await connection.execute(`
            UPDATE students 
            SET class_id = ?, class = ?
            WHERE id = ?
          `, [targetClass.id, targetClass.name, student.id]);
          
          console.log(`✅ Assigned ${student.name} to ${grade} ${targetClass.name}`);
          totalAssigned++;
          
          // Move to next class for even distribution
          classIndex = (classIndex + 1) % availableClasses.length;
        }
      }
      
      console.log(`🎉 Successfully assigned ${totalAssigned} students to classes`);
    }

    // Show final summary
    const [summary] = await connection.execute(`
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
    console.log('Grade | Class | Students/Capacity | Teacher');
    console.log('------|-------|-------------------|--------');
    summary.forEach(row => {
      const teacher = row.teacher_name || 'Not assigned';
      console.log(`${row.grade.padEnd(8)} | ${row.class_name.padEnd(5)} | ${String(row.assigned_students).padStart(2)}/${String(row.capacity).padEnd(8)} | ${teacher}`);
    });

    console.log('\n✅ Sample data population completed successfully!');
    console.log('\n🌟 You can now:');
    console.log('   1. Start the frontend: cd frontend && npm run dev');
    console.log('   2. Login as admin: admin@school.com / password123');
    console.log('   3. View the Classes page with populated data');
    
  } catch (error) {
    console.error('❌ Sample data population failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run the population
if (require.main === module) {
  populateSampleData()
    .then(() => {
      console.log('✅ Sample data population completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Sample data population failed:', error);
      process.exit(1);
    });
}

module.exports = { populateSampleData };

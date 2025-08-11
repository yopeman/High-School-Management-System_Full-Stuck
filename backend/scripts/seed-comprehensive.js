require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seedComprehensive() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    console.log('✅ Connected to database');

    // Create admin user if not exists
    const [adminExists] = await connection.execute('SELECT id FROM users WHERE email = ?', ['admin@school.com']);
    let adminId;
    if (adminExists.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('admin123', salt);
      const [result] = await connection.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin User', 'admin@school.com', hash, 'admin']
      );
      adminId = result.insertId;
      console.log('👑 Created admin user');
    } else {
      adminId = adminExists[0].id;
    }

    // Create more teachers
    const teachers = [
      { name: 'Alice Johnson', email: 'alice.johnson@school.com', subject: 'Mathematics', qualification: 'M.Ed', experience: 8 },
      { name: 'Bob Smith', email: 'bob.smith@school.com', subject: 'Science', qualification: 'Ph.D', experience: 12 },
      { name: 'Carol Davis', email: 'carol.davis@school.com', subject: 'English', qualification: 'B.Ed', experience: 6 },
      { name: 'David Wilson', email: 'david.wilson@school.com', subject: 'History', qualification: 'M.A', experience: 10 },
      { name: 'Eva Brown', email: 'eva.brown@school.com', subject: 'Art', qualification: 'B.F.A', experience: 4 }
    ];

    const teacherProfileIds = [];
    for (const teacher of teachers) {
      const [exists] = await connection.execute('SELECT id FROM users WHERE email = ?', [teacher.email]);
      let userId;
      if (exists.length === 0) {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('teacher123', salt);
        const [result] = await connection.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [teacher.name, teacher.email, hash, 'teacher']
        );
        userId = result.insertId;
      } else {
        userId = exists[0].id;
      }

      // Check if teacher profile exists
      const [profileExists] = await connection.execute('SELECT id FROM teachers WHERE user_id = ?', [userId]);
      let teacherProfileId;
      if (profileExists.length === 0) {
        const [result] = await connection.execute(
          'INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years) VALUES (?, ?, ?, ?, ?)',
          [userId, `EMP-${userId}`, teacher.subject, teacher.qualification, teacher.experience]
        );
        teacherProfileId = result.insertId;
      } else {
        teacherProfileId = profileExists[0].id;
      }
      teacherProfileIds.push(teacherProfileId);
      console.log(`👨‍🏫 Created/verified teacher: ${teacher.name} (Profile ID: ${teacherProfileId})`);
    }

    // Create classes
    const classes = [
      { name: '10A', grade: '10', teacherId: teacherProfileIds[0], capacity: 25 },
      { name: '10B', grade: '10', teacherId: teacherProfileIds[1], capacity: 28 },
      { name: '11A', grade: '11', teacherId: teacherProfileIds[2], capacity: 22 },
      { name: '11B', grade: '11', teacherId: teacherProfileIds[3], capacity: 26 },
      { name: '12A', grade: '12', teacherId: teacherProfileIds[4], capacity: 24 }
    ];

    const classIds = [];
    for (const cls of classes) {
      const [exists] = await connection.execute('SELECT id FROM classes WHERE name = ? AND grade = ?', [cls.name, cls.grade]);
      let classId;
      if (exists.length === 0) {
        const [result] = await connection.execute(
          'INSERT INTO classes (name, grade, teacher_id, capacity) VALUES (?, ?, ?, ?)',
          [cls.name, cls.grade, cls.teacherId, cls.capacity]
        );
        classId = result.insertId;
      } else {
        classId = exists[0].id;
      }
      classIds.push(classId);
      console.log(`🏫 Created/verified class: ${cls.grade} ${cls.name} (ID: ${classId})`);
    }

    // Create parent users
    const parents = [
      { name: 'John Parent', email: 'john.parent@email.com' },
      { name: 'Jane Parent', email: 'jane.parent@email.com' },
      { name: 'Mike Parent', email: 'mike.parent@email.com' },
      { name: 'Sarah Parent', email: 'sarah.parent@email.com' },
      { name: 'Tom Parent', email: 'tom.parent@email.com' }
    ];

    const parentIds = [];
    for (const parent of parents) {
      const [exists] = await connection.execute('SELECT id FROM users WHERE email = ?', [parent.email]);
      let userId;
      if (exists.length === 0) {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('parent123', salt);
        const [result] = await connection.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [parent.name, parent.email, hash, 'parent']
        );
        userId = result.insertId;
      } else {
        userId = exists[0].id;
      }
      parentIds.push(userId);
      console.log(`👨‍👩‍👧‍👦 Created/verified parent: ${parent.name}`);
    }

    // Create more students
    const students = [
      { name: 'Alex Johnson', email: 'alex.johnson@student.com', roll: 'RN-1001', grade: '10', className: '10A', parentId: parentIds[0] },
      { name: 'Bella Smith', email: 'bella.smith@student.com', roll: 'RN-1002', grade: '10', className: '10A', parentId: parentIds[0] },
      { name: 'Charlie Davis', email: 'charlie.davis@student.com', roll: 'RN-1003', grade: '10', className: '10B', parentId: parentIds[1] },
      { name: 'Diana Wilson', email: 'diana.wilson@student.com', roll: 'RN-1004', grade: '10', className: '10B', parentId: parentIds[1] },
      { name: 'Ethan Brown', email: 'ethan.brown@student.com', roll: 'RN-1101', grade: '11', className: '11A', parentId: parentIds[2] },
      { name: 'Fiona Garcia', email: 'fiona.garcia@student.com', roll: 'RN-1102', grade: '11', className: '11A', parentId: parentIds[2] },
      { name: 'George Martinez', email: 'george.martinez@student.com', roll: 'RN-1103', grade: '11', className: '11B', parentId: parentIds[3] },
      { name: 'Hannah Lee', email: 'hannah.lee@student.com', roll: 'RN-1104', grade: '11', className: '11B', parentId: parentIds[3] },
      { name: 'Ian Taylor', email: 'ian.taylor@student.com', roll: 'RN-1201', grade: '12', className: '12A', parentId: parentIds[4] },
      { name: 'Julia Anderson', email: 'julia.anderson@student.com', roll: 'RN-1202', grade: '12', className: '12A', parentId: parentIds[4] }
    ];

    const studentIds = [];
    for (const student of students) {
      const [exists] = await connection.execute('SELECT id FROM users WHERE email = ?', [student.email]);
      let userId;
      if (exists.length === 0) {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('student123', salt);
        const [result] = await connection.execute(
          'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [student.name, student.email, hash, 'student']
        );
        userId = result.insertId;
      } else {
        userId = exists[0].id;
      }

      // Check if student profile exists by user_id
      const [profileExists] = await connection.execute('SELECT id FROM students WHERE user_id = ?', [userId]);
      if (profileExists.length === 0) {
        // Check if roll number already exists
        const [rollExists] = await connection.execute('SELECT id FROM students WHERE roll_number = ?', [student.roll]);
        if (rollExists.length === 0) {
          await connection.execute(
            'INSERT INTO students (user_id, roll_number, grade, class, parent_id) VALUES (?, ?, ?, ?, ?)',
            [userId, student.roll, student.grade, student.className, student.parentId]
          );
          console.log(`👨‍🎓 Created new student: ${student.name} - ${student.grade} ${student.className}`);
        } else {
          console.log(`⚠️  Roll number ${student.roll} already exists, skipping student: ${student.name}`);
        }
      } else {
        console.log(`👨‍🎓 Student profile already exists: ${student.name} - ${student.grade} ${student.className}`);
      }
      studentIds.push(userId);
    }

    console.log('\n🎯 Comprehensive seeding completed successfully!');
    console.log(`📊 Created ${teachers.length} teachers, ${classes.length} classes, ${parents.length} parents, ${students.length} students`);

  } catch (error) {
    console.error('❌ Error in comprehensive seeding:', error);
  } finally {
    if (connection) {
      connection.release();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the seed function
seedComprehensive()
  .then(() => {
    console.log('🎯 Comprehensive seeding completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Comprehensive seeding failed:', error);
    process.exit(1);
  });

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seedCore() {
  try {
    // Seed teachers if empty
    const [tCount] = await pool.execute('SELECT COUNT(*) AS c FROM teachers');
    if ((tCount[0]?.c || 0) === 0) {
      // Need users first
      const teacherUsers = [
        { name: 'Alice Teacher', email: 'alice.teacher@example.com', role: 'teacher' },
        { name: 'Bob Teacher', email: 'bob.teacher@example.com', role: 'teacher' },
      ];
      for (const u of teacherUsers) {
        const [exists] = await pool.execute('SELECT id FROM users WHERE email = ?', [u.email]);
        let userId;
        if (exists.length) {
          userId = exists[0].id;
        } else {
          const salt = await bcrypt.genSalt(10);
          const hash = await bcrypt.hash('password123', salt);
          const [r] = await pool.execute('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [u.name, u.email, hash, u.role]);
          userId = r.insertId;
        }
        await pool.execute(
          'INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years) VALUES (?, ?, ?, ?, ?)',
          [userId, `EMP-${userId}`, 'Mathematics', 'B.Ed', 5]
        );
      }
      console.log('Seeded teachers');
    }

    // Seed students if empty
    const [sCount] = await pool.execute('SELECT COUNT(*) AS c FROM students');
    if ((sCount[0]?.c || 0) === 0) {
      const studentUsers = [
        { name: 'John Student', email: 'john.student@example.com', role: 'student', roll: 'RN-1001', grade: '10', className: '10A' },
        { name: 'Jane Student', email: 'jane.student@example.com', role: 'student', roll: 'RN-1002', grade: '11', className: '11B' },
      ];
      for (const u of studentUsers) {
        const [exists] = await pool.execute('SELECT id FROM users WHERE email = ?', [u.email]);
        let userId;
        if (exists.length) {
          userId = exists[0].id;
        } else {
          const salt = await bcrypt.genSalt(10);
          const hash = await bcrypt.hash('password123', salt);
          const [r] = await pool.execute('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [u.name, u.email, hash, u.role]);
          userId = r.insertId;
        }
        await pool.execute(
          'INSERT INTO students (user_id, roll_number, grade, class) VALUES (?, ?, ?, ?)',
          [userId, u.roll, u.grade, u.className]
        );
      }
      console.log('Seeded students');
    }
    process.exit(0);
  } catch (e) {
    console.error('Seed core failed:', e);
    process.exit(1);
  }
}

seedCore();




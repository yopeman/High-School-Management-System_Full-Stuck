require('dotenv').config();
const { pool } = require('../config/database');

async function seedRegistrations() {
  try {
    // Ensure table exists (safety for running without server init)
    await pool.execute(`CREATE TABLE IF NOT EXISTS registrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_type ENUM('new','existing') NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      student_id VARCHAR(50) NULL,
      current_class VARCHAR(50) NULL,
      next_class VARCHAR(50) NULL,
      status ENUM('submitted','pending_review','approved','rejected') NOT NULL DEFAULT 'submitted',
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`);

    // Ensure table exists (idempotent)
    await pool.execute(`CREATE TABLE IF NOT EXISTS registrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_type ENUM('new','existing') NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NOT NULL,
      student_id VARCHAR(50) NULL,
      current_class VARCHAR(50) NULL,
      next_class VARCHAR(50) NULL,
      status ENUM('submitted','pending_review','approved','rejected') NOT NULL DEFAULT 'submitted',
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_pending_email (email, status)
    )`);

    const mock = [
      { student_type: 'new', first_name: 'Liya', last_name: 'Bekele', email: 'liya.bekele@example.com', phone: '+251900000001', status: 'submitted' },
      { student_type: 'existing', first_name: 'Yonatan', last_name: 'Tadesse', email: 'yonatan.t@example.com', phone: '+251900000002', student_id: 'STU1001', current_class: 'grade10', next_class: 'grade11', status: 'pending_review' },
      { student_type: 'new', first_name: 'Sara', last_name: 'Abebe', email: 'sara.abebe@example.com', phone: '+251900000003', status: 'approved' },
      { student_type: 'existing', first_name: 'Dawit', last_name: 'Kebede', email: 'dawit.k@example.com', phone: '+251900000004', student_id: 'STU1012', current_class: 'grade11', next_class: 'grade12', status: 'rejected' },
      { student_type: 'new', first_name: 'Hanna', last_name: 'Alemu', email: 'hanna.alemu@example.com', phone: '+251900000005', status: 'submitted' },
    ];

    for (const r of mock) {
      const [exists] = await pool.execute('SELECT id FROM registrations WHERE email = ? LIMIT 1', [r.email]);
      if (exists.length) continue;
      await pool.execute(
        `INSERT INTO registrations (student_type, first_name, last_name, email, phone, student_id, current_class, next_class, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
        [r.student_type, r.first_name, r.last_name, r.email, r.phone, r.student_id || null, r.current_class || null, r.next_class || null, r.status]
      );
      console.log(`Inserted registration: ${r.first_name} ${r.last_name} (${r.student_type})`);
    }

    // Generate additional sample rows
    const classes = ['grade9','grade10','grade11','grade12'];
    const statuses = ['submitted','pending_review','approved','rejected'];
    for (let i = 1; i <= 30; i++) {
      const type = Math.random() < 0.5 ? 'new' : 'existing';
      const first = `Student${i}`;
      const last = `Demo${i}`;
      const email = `student${i}@example.com`;
      const phone = `+2519${String(10000000 + i).slice(0,8)}`;
      const status = statuses[i % statuses.length];
      const studentId = type === 'existing' ? `STU${1000 + i}` : null;
      const currentClass = type === 'existing' ? classes[i % classes.length] : null;
      const nextClass = type === 'existing' ? classes[(i + 1) % classes.length] : null;

      const [exists] = await pool.execute('SELECT id FROM registrations WHERE email = ? LIMIT 1', [email]);
      if (exists.length) continue;
      await pool.execute(
        `INSERT INTO registrations (student_type, first_name, last_name, email, phone, student_id, current_class, next_class, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [type, first, last, email, phone, studentId, currentClass, nextClass, status]
      );
    }

    console.log('Done seeding registrations.');
    process.exit(0);
  } catch (e) {
    console.error('Seed registrations failed:', e);
    process.exit(1);
  }
}

seedRegistrations();



require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

const testUsers = [
  {
    name: 'Admin User',
    email: 'admin@school.com',
    password: 'admin123',
    role: 'admin'
  },
  {
    name: 'Teacher User',
    email: 'teacher@school.com',
    password: 'teacher123',
    role: 'teacher'
  },
  {
    name: 'Parent User',
    email: 'parent@school.com',
    password: 'parent123',
    role: 'parent'
  },
  {
    name: 'Student User',
    email: 'student@school.com',
    password: 'student123',
    role: 'student'
  }
];

const addTestUsers = async () => {
  try {
    console.log('🚀 Starting to add test users...');
    console.log('📊 Database config:', {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      database: process.env.DB_NAME || 'school_management'
    });
    
    for (const user of testUsers) {
      // Check if user already exists
      const [existingUsers] = await pool.execute(
        'SELECT id FROM users WHERE email = ?',
        [user.email]
      );

      if (existingUsers.length > 0) {
        console.log(`⚠️  User ${user.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);

      // Create user
      const [result] = await pool.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [user.name, user.email, hashedPassword, user.role]
      );

      console.log(`✅ Added user: ${user.name} (${user.email}) - Role: ${user.role}`);
    }

    console.log('🎉 All test users have been added successfully!');
    
    // Display all users
    const [users] = await pool.execute('SELECT id, name, email, role FROM users');
    console.log('\n📋 Current users in database:');
    users.forEach(user => {
      console.log(`  - ${user.name} (${user.email}) - ${user.role}`);
    });

  } catch (error) {
    console.error('❌ Error adding test users:', error);
  } finally {
    process.exit(0);
  }
};

// Run the script
addTestUsers();

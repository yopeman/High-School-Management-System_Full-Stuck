const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
require('dotenv').config();

async function createAdmin() {
  try {
    console.log('🔧 Creating admin user...');
    
    const connection = await pool.getConnection();
    
    // Delete existing admin if exists
    await connection.execute('DELETE FROM users WHERE email = ?', ['admin@school.com']);
    
    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    // Create admin user
    await connection.execute(`
      INSERT INTO users (name, email, password, role, phone, address, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `, [
      'System Administrator',
      'admin@school.com', 
      hashedPassword,
      'admin',
      '+1234567890',
      'Admin Office'
    ]);
    
    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@school.com');
    console.log('🔑 Password: password123');
    
    connection.release();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Failed to create admin user:', error.message);
    process.exit(1);
  }
}

createAdmin();

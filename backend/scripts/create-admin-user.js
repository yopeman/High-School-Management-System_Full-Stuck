const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function createAdminUser() {
  try {
    console.log('🔧 Creating admin user...');
    
    // Check if admin user already exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      ['admin@springfield.edu']
    );

    if (existingUsers.length > 0) {
      console.log('✅ Admin user already exists');
      const [user] = await pool.execute(
        'SELECT id, name, email, role FROM users WHERE email = ?',
        ['admin@springfield.edu']
      );
      console.log('📋 Admin user details:', user[0]);
      return user[0];
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const [result] = await pool.execute(
      `INSERT INTO users (name, email, password, role, phone, address) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Admin User',
        'admin@springfield.edu',
        hashedPassword,
        'admin',
        '+1 (555) 123-4567',
        '123 Education Street, Springfield, ST 12345'
      ]
    );

    console.log('✅ Admin user created successfully');
    console.log('📋 Admin user details:');
    console.log(`  - ID: ${result.insertId}`);
    console.log(`  - Name: Admin User`);
    console.log(`  - Email: admin@springfield.edu`);
    console.log(`  - Password: admin123`);
    console.log(`  - Role: admin`);

    return { id: result.insertId, name: 'Admin User', email: 'admin@springfield.edu', role: 'admin' };
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    throw error;
  }
}

// Run the script
createAdminUser()
  .then(() => {
    console.log('\n🏁 Admin user setup completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Admin user setup failed:', error.message);
    process.exit(1);
  });

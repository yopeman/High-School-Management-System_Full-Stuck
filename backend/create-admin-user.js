const bcrypt = require('bcryptjs');
const { pool } = require('./config/database');

async function createAdminUser() {
  try {
    console.log('Creating admin user...');
    
    // Check if admin user already exists
    const [existingUsers] = await pool.execute(
      'SELECT id, name, email FROM users WHERE email = ?',
      ['admin@springfield.edu']
    );
    
    if (existingUsers.length > 0) {
      console.log('✅ Admin user already exists:', existingUsers[0]);
      return existingUsers[0];
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Create admin user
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
    
    console.log('✅ Admin user created successfully with ID:', result.insertId);
    
    // Fetch the created user
    const [newUser] = await pool.execute(
      'SELECT id, name, email, role, phone, address FROM users WHERE id = ?',
      [result.insertId]
    );
    
    console.log('New admin user details:', newUser[0]);
    return newUser[0];
    
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    throw error;
  }
}

// Run the function
createAdminUser()
  .then(() => {
    console.log('Admin user setup completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Admin user setup failed:', error);
    process.exit(1);
  });

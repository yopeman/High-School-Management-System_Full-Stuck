const { pool } = require('../config/database');

async function checkAdminUsers() {
  try {
    console.log('🔍 Checking for admin users...');
    
    const [rows] = await pool.execute('SELECT id, name, email, role FROM users WHERE role = "admin" LIMIT 5');
    console.log('Admin users found:', rows.length);
    
    if (rows.length > 0) {
      rows.forEach((user, index) => {
        console.log(`${index + 1}. ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}`);
      });
    } else {
      console.log('❌ No admin users found!');
    }
    
  } catch (error) {
    console.error('❌ Error checking admin users:', error);
  } finally {
    await pool.end();
  }
}

checkAdminUsers();

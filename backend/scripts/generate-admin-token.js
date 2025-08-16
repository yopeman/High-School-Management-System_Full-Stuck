const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

async function generateAdminToken() {
  try {
    console.log('🔑 Generating admin token...');
    
    // Get admin user from database
    const [users] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE role = "admin" LIMIT 1'
    );
    
    if (users.length === 0) {
      console.log('❌ No admin user found in database');
      return;
    }
    
    const adminUser = users[0];
    console.log('✅ Admin user found:', {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role
    });
    
    // Generate JWT token
    const token = jwt.sign(
      { id: adminUser.id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '30d' }
    );
    
    console.log('\n🎉 Admin Token Generated Successfully!');
    console.log('=====================================');
    console.log('Token:', token);
    console.log('\n📋 Copy this token and use it in your frontend:');
    console.log('localStorage.setItem("authToken", "' + token + '")');
    console.log('\n🔗 Or test the API directly:');
    console.log('curl -H "Authorization: Bearer ' + token + '" http://localhost:5000/api/users/' + adminUser.id);
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error generating admin token:', error);
    process.exit(1);
  }
}

generateAdminToken();

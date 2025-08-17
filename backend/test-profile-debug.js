const { pool } = require('./config/database');

async function testProfileData() {
  try {
    console.log('🔍 Testing profile data in database...');
    
    // Check users table structure
    const [columns] = await pool.execute('DESCRIBE users');
    console.log('📋 Users table columns:', columns.map(col => col.Field));
    
    // Check admin user data
    const [users] = await pool.execute('SELECT id, name, email, role, profile_image, phone, address FROM users WHERE role = "admin" LIMIT 1');
    
    if (users.length > 0) {
      const user = users[0];
      console.log('👤 Admin user data:', {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile_image: user.profile_image,
        phone: user.phone,
        address: user.address
      });
      
      // Check if profile_image is null or empty
      if (user.profile_image === null) {
        console.log('❌ profile_image is NULL');
      } else if (user.profile_image === '') {
        console.log('❌ profile_image is empty string');
      } else {
        console.log('✅ profile_image has value:', user.profile_image);
      }
    } else {
      console.log('❌ No admin user found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

testProfileData();






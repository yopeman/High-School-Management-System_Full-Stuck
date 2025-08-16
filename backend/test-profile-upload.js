const fs = require('fs');
const path = require('path');

// Test the profile image upload functionality
console.log('🧪 Testing Profile Image Upload Functionality...\n');

// Check if uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
const profilesDir = path.join(uploadsDir, 'profiles');

console.log('📁 Checking upload directories...');
console.log(`Uploads directory: ${uploadsDir}`);
console.log(`Profiles directory: ${profilesDir}`);

if (!fs.existsSync(uploadsDir)) {
  console.log('❌ Uploads directory does not exist');
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Created uploads directory');
} else {
  console.log('✅ Uploads directory exists');
}

if (!fs.existsSync(profilesDir)) {
  console.log('❌ Profiles directory does not exist');
  fs.mkdirSync(profilesDir, { recursive: true });
  console.log('✅ Created profiles directory');
} else {
  console.log('✅ Profiles directory exists');
}

// Check if there are any existing profile images
console.log('\n🖼️  Checking for existing profile images...');
if (fs.existsSync(profilesDir)) {
  const files = fs.readdirSync(profilesDir);
  if (files.length > 0) {
    console.log(`Found ${files.length} profile image(s):`);
    files.forEach(file => {
      const filePath = path.join(profilesDir, file);
      const stats = fs.statSync(filePath);
      console.log(`  - ${file} (${(stats.size / 1024).toFixed(2)} KB)`);
    });
  } else {
    console.log('No profile images found');
  }
}

// Test database connection for profile updates
console.log('\n🗄️  Testing database connection...');
const { pool } = require('./config/database');

pool.execute('SELECT 1')
  .then(() => {
    console.log('✅ Database connection successful');
    
    // Test user profile query
    return pool.execute('SELECT id, name, email, profile_image FROM users WHERE role = "admin" LIMIT 1');
  })
  .then(([rows]) => {
    if (rows.length > 0) {
      const user = rows[0];
      console.log('✅ Found admin user:');
      console.log(`  - ID: ${user.id}`);
      console.log(`  - Name: ${user.name}`);
      console.log(`  - Email: ${user.email}`);
      console.log(`  - Profile Image: ${user.profile_image || 'None'}`);
    } else {
      console.log('❌ No admin users found in database');
    }
  })
  .catch(error => {
    console.error('❌ Database test failed:', error.message);
  })
  .finally(() => {
    console.log('\n🏁 Profile upload test completed');
    process.exit(0);
  });

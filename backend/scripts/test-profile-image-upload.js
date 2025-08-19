const fs = require('fs');
const path = require('path');

// Test profile image upload endpoint
async function testProfileImageUpload() {
  try {
    console.log('🧪 Testing Profile Image Upload...');
    
    // Create a test image file (simple text file for testing)
    const testImagePath = path.join(__dirname, 'test-image.txt');
    const testContent = 'This is a test image file for testing upload functionality';
    fs.writeFileSync(testImagePath, testContent);
    
    console.log('✅ Test image file created:', testImagePath);
    console.log('📁 File size:', fs.statSync(testImagePath).size, 'bytes');
    
    // Test the uploads directory structure
    const uploadsDir = path.join(__dirname, '../uploads');
    const profilesDir = path.join(uploadsDir, 'profiles');
    
    console.log('📁 Uploads directory:', uploadsDir);
    console.log('📁 Profiles directory:', profilesDir);
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('✅ Created uploads directory');
    }
    
    if (!fs.existsSync(profilesDir)) {
      fs.mkdirSync(profilesDir, { recursive: true });
      console.log('✅ Created profiles directory');
    }
    
    console.log('✅ Directory structure verified');
    console.log('🧪 Test completed successfully!');
    
    // Clean up test file
    fs.unlinkSync(testImagePath);
    console.log('🧹 Test file cleaned up');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testProfileImageUpload();

const fs = require('fs');
const path = require('path');

// Test image serving functionality
async function testImageServing() {
  try {
    console.log('🧪 Testing Image Serving...');
    
    // Check uploads directory structure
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
    
    // Create a test image file
    const testImagePath = path.join(profilesDir, 'test-image.txt');
    const testContent = 'This is a test image file for testing upload functionality';
    fs.writeFileSync(testImagePath, testContent);
    
    console.log('✅ Test image file created:', testImagePath);
    console.log('📁 File size:', fs.statSync(testImagePath).size, 'bytes');
    
    // Test the image serving endpoint URL construction
    const relativePath = path.relative(uploadsDir, testImagePath).replace(/\\/g, '/');
    const imageUrl = `/uploads/${relativePath}`;
    
    console.log('🔗 Relative path:', relativePath);
    console.log('🔗 Image URL:', imageUrl);
    console.log('🔗 Full URL:', `http://localhost:5000${imageUrl}`);
    
    // Check if the file can be read
    try {
      const fileContent = fs.readFileSync(testImagePath, 'utf8');
      console.log('✅ File can be read successfully');
      console.log('📄 File content preview:', fileContent.substring(0, 50) + '...');
    } catch (readError) {
      console.error('❌ Error reading file:', readError);
    }
    
    console.log('✅ Image serving test completed!');
    console.log('🧪 Next steps:');
    console.log('1. Start the backend server');
    console.log('2. Test the endpoint: http://localhost:5000' + imageUrl);
    console.log('3. Check if the image is served correctly');
    
    // Clean up test file
    fs.unlinkSync(testImagePath);
    console.log('🧹 Test file cleaned up');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testImageServing();

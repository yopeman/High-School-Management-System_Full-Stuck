const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

async function testProfileEndpoints() {
  console.log('🧪 Testing Profile Endpoints...\n');

  try {
    // Test 1: Get profile without auth (should fail)
    console.log('1️⃣ Testing GET /profile without authentication...');
    try {
      const response = await axios.get(`${API_BASE}/profile`);
      console.log('❌ Should have failed but got:', response.status);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Correctly returned 401 Unauthorized');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    // Test 2: Update profile without auth (should fail)
    console.log('\n2️⃣ Testing PUT /profile without authentication...');
    try {
      const response = await axios.put(`${API_BASE}/profile`, {
        name: 'Test User',
        email: 'test@example.com'
      });
      console.log('❌ Should have failed but got:', response.status);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Correctly returned 401 Unauthorized');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    // Test 3: Update profile image without auth (should fail)
    console.log('\n3️⃣ Testing PATCH /profile/image without authentication...');
    try {
      const formData = new FormData();
      formData.append('profile_image', 'test-image.jpg');
      
      const response = await axios.patch(`${API_BASE}/profile/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      console.log('❌ Should have failed but got:', response.status);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Correctly returned 401 Unauthorized');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    console.log('\n🎯 All tests completed!');
    console.log('\n📝 To test with authentication:');
    console.log('1. Login to get a JWT token');
    console.log('2. Use the token in Authorization header: Bearer <token>');
    console.log('3. Test the endpoints again');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the tests
testProfileEndpoints();

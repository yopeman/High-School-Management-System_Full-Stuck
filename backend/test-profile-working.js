const http = require('http');

const API_BASE = 'http://localhost:5000/api';

async function testProfileEndpoints() {
  console.log('🧪 Testing Profile Endpoints with Running Backend...\n');

  try {
    // Test 1: Check if backend is accessible
    console.log('1️⃣ Testing backend accessibility...');
    const healthCheck = await makeRequest('/health', 'GET');
    if (healthCheck.status === 200) {
      console.log('✅ Backend is accessible');
    } else {
      console.log('⚠️ Backend responded with status:', healthCheck.status);
    }

    // Test 2: Test profile endpoints without auth (should fail)
    console.log('\n2️⃣ Testing profile endpoints without authentication...');
    
    // Test GET /profile
    const getProfileResponse = await makeRequest('/profile', 'GET');
    if (getProfileResponse.status === 401) {
      console.log('✅ GET /profile correctly returns 401 Unauthorized');
    } else {
      console.log('❌ GET /profile unexpected response:', getProfileResponse.status);
    }

    // Test PUT /profile
    const putProfileResponse = await makeRequest('/profile', 'PUT', { name: 'Test User' });
    if (putProfileResponse.status === 401) {
      console.log('✅ PUT /profile correctly returns 401 Unauthorized');
    } else {
      console.log('❌ PUT /profile unexpected response:', putProfileResponse.status);
    }

    // Test PATCH /profile/image
    const patchImageResponse = await makeRequest('/profile/image', 'PATCH');
    if (patchImageResponse.status === 401) {
      console.log('✅ PATCH /profile/image correctly returns 401 Unauthorized');
    } else {
      console.log('❌ PATCH /profile/image unexpected response:', patchImageResponse.status);
    }

    console.log('\n🎉 All profile endpoint tests completed!');
    console.log('\n💡 To test with authentication:');
    console.log('1. Login to the frontend with admin credentials');
    console.log('2. Upload a profile image in the settings page');
    console.log('3. Check the browser console for debug logs');
    console.log('4. Verify the image appears in header and sidebar');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

function makeRequest(path, method, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: `/api${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: responseData
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Run the test
testProfileEndpoints();





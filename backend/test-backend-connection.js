const fetch = require('node-fetch');

async function testBackendConnection() {
  try {
    console.log('Testing backend connection...');
    
    // Test if server is running
    const response = await fetch('http://localhost:5000/api/users/1');
    console.log('Response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Backend is accessible!');
      console.log('Response data:', data);
    } else {
      console.log('❌ Backend responded with error:', response.status);
    }
  } catch (error) {
    console.log('❌ Backend connection failed:', error.message);
    console.log('Make sure the backend server is running on port 5000');
  }
}

testBackendConnection();

// Simple test script to verify API connection
const API_BASE_URL = 'http://localhost:5000/api';

async function testLogin() {
  try {
    console.log('🧪 Testing API connection...');
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@school.com',
        password: 'admin123'
      })
    });

    const data = await response.json();
    
    console.log('📊 Response status:', response.status);
    console.log('📊 Response data:', data);
    
    if (data.success) {
      console.log('✅ Login successful!');
      console.log('👤 User:', data.data.user);
      console.log('🔑 Token:', data.data.token ? 'Present' : 'Missing');
    } else {
      console.log('❌ Login failed:', data.error);
    }
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

// Run the test
testLogin();




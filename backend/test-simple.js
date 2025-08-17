const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('🧪 Testing announcements API...');
    
    // Test without authentication (should fail)
    console.log('\n📡 Testing without auth...');
    const noAuthResponse = await fetch('http://localhost:5000/api/announcements');
    const noAuthData = await noAuthResponse.json();
    console.log('❌ No auth response:', noAuthData);
    
    // Test with a simple GET request to see if server is running
    console.log('\n📡 Testing server health...');
    const healthResponse = await fetch('http://localhost:5000/health');
    if (healthResponse.ok) {
      const healthData = await healthResponse.text();
      console.log('✅ Health check:', healthData);
    } else {
      console.log('❌ Health check failed:', healthResponse.status);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAPI();

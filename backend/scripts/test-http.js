const http = require('http');

function testHTTPEndpoint() {
  console.log('🧪 Testing HTTP endpoint...\n');
  
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/fees/records?page=1&limit=10',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer test-token' // This will fail auth but should reach the endpoint
    }
  };

  const req = http.request(options, (res) => {
    console.log(`📊 Status: ${res.statusCode} ${res.statusMessage}`);
    console.log(`📋 Headers:`, res.headers);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('📦 Response body:', data);
    });
  });

  req.on('error', (error) => {
    console.error('❌ Request failed:', error.message);
  });

  req.end();
}

testHTTPEndpoint();

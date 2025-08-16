const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`✅ Backend server is running on port 5000`);
  console.log(`📊 Health check response: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('📋 Health check data:', response);
    } catch (e) {
      console.log('📋 Raw response:', data);
    }
  });
});

req.on('error', (e) => {
  console.error(`❌ Backend server is NOT running on port 5000`);
  console.error(`❌ Error: ${e.message}`);
  console.log('\n💡 To start the backend server:');
  console.log('1. cd backend');
  console.log('2. npm start');
  console.log('3. Or: node server.js');
});

req.end();





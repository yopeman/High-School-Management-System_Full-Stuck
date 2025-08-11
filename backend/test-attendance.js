const http = require('http');

async function testAttendanceAPI() {
  try {
    // First login to get token
    const loginData = JSON.stringify({
      email: 'admin@school.com',
      password: 'admin123'
    });

    const loginResponse = await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': loginData.length
        }
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
      });
      req.on('error', reject);
      req.write(loginData);
      req.end();
    });

    if (loginResponse.status !== 200) {
      console.log('Login failed:', loginResponse.status, loginResponse.data);
      return;
    }

    const loginResult = JSON.parse(loginResponse.data);
    const token = loginResult.data.token;
    console.log('✅ Login successful, token obtained');

    // Now test the attendance API
    const attendanceResponse = await new Promise((resolve, reject) => {
      const req = http.request({
        hostname: 'localhost',
        port: 5000,
        path: '/api/analytics/attendance',
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
      });
      req.on('error', reject);
      req.end();
    });

    console.log('📊 Attendance API Response:');
    console.log('Status:', attendanceResponse.status);
    console.log('Data:', attendanceResponse.data);

    if (attendanceResponse.status === 200) {
      const result = JSON.parse(attendanceResponse.data);
      if (result.success) {
        console.log('✅ Attendance API working correctly!');
        console.log('Today\'s data:', result.data.today);
        console.log('Class attendance count:', result.data.classAttendance.length);
        console.log('Student attendance count:', result.data.studentAttendance.length);
        console.log('Alerts count:', result.data.alerts.length);
      } else {
        console.log('❌ Attendance API returned error:', result.error);
      }
    } else {
      console.log('❌ Attendance API failed with status:', attendanceResponse.status);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Wait a bit for server to start, then test
setTimeout(testAttendanceAPI, 2000);

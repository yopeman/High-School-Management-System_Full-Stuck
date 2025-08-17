const fetch = require('node-fetch').default;

async function testTeacherProfile() {
  try {
    console.log('🧪 Testing teacher profile endpoint...');
    
    // First, let's try to login to get a token
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'teacher@school.com',
        password: 'teacher123'
      })
    });

    if (!loginResponse.ok) {
      console.log('❌ Login failed:', loginResponse.status, loginResponse.statusText);
      const errorText = await loginResponse.text();
      console.log('Error details:', errorText);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login successful:', loginData.success);
    
    if (loginData.success && loginData.data && loginData.data.token) {
      const token = loginData.data.token;
      console.log('🔑 Token received:', token.substring(0, 20) + '...');
      
      // Decode token to see user info
      const tokenParts = token.split('.');
      if (tokenParts.length === 3) {
        const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
        console.log('🔍 Token payload:', payload);
        console.log('🔍 Token has role:', !!payload.role);
        console.log('🔍 Token has id:', !!payload.id);
      }
      
      // Now test the teacher profile endpoint
      console.log('📡 Making request to: http://localhost:5000/api/teachers/profile');
      const profileResponse = await fetch('http://localhost:5000/api/teachers/profile', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      console.log('📡 Profile response status:', profileResponse.status);
      console.log('📡 Profile response headers:', Object.fromEntries(profileResponse.headers.entries()));
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        console.log('✅ Profile fetch successful:', profileData);
      } else {
        const errorText = await profileResponse.text();
        console.log('❌ Profile fetch failed:', errorText);
      }
    } else {
      console.log('❌ No token in login response');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testTeacherProfile();

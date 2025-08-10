const http = require('http');

function req(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(body) : null;
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': data.length } : {}),
        ...headers,
      },
    };
    const req = http.request(options, (res) => {
      let buf = '';
      res.on('data', (chunk) => (buf += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: buf }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  try {
    const login = await req('POST', '/api/auth/login', JSON.stringify({ email: 'admin@school.com', password: 'admin123' }));
    console.log('LOGIN STATUS:', login.status);
    console.log('LOGIN BODY:', login.body);
    const token = JSON.parse(login.body)?.data?.token;
    if (!token) {
      console.error('No token in response');
      process.exit(1);
    }
    const regs = await req('GET', '/api/registrations', null, { Authorization: 'Bearer ' + token });
    console.log('REGS STATUS:', regs.status);
    console.log('REGS BODY:', regs.body);
  } catch (e) {
    console.error('Test failed:', e);
    process.exit(1);
  }
})();





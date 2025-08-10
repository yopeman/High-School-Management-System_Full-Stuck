const http = require('http');

function req(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(body) : null;
    const opts = { hostname: 'localhost', port: 5000, path, method, headers: { 'Content-Type': 'application/json', ...(data ? { 'Content-Length': data.length } : {}) } };
    const r = http.request(opts, (res) => { let buf = ''; res.on('data', (c) => (buf += c)); res.on('end', () => resolve({ status: res.statusCode, body: buf })); });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

(async () => {
  const payload = { studentType: 'existing', firstName: 'Test', lastName: 'User', email: 'test.reg@example.com', phone: '+251900000099', studentId: 'STU9999', currentClass: 'grade10', nextClass: 'grade11' };
  const res = await req('POST', '/api/registrations', JSON.stringify(payload));
  console.log('STATUS:', res.status);
  console.log(res.body);
})();





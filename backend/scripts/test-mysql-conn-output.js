const fs = require('fs');
const path = require('path');
// Load .env so database config picks up DB credentials
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const outFile = path.join(__dirname, 'test-mysql-conn-result.json');

(async () => {
  const { testConnection } = require('../config/database');
  try {
    await testConnection();
    fs.writeFileSync(outFile, JSON.stringify({ success: true, message: 'Connected' }, null, 2));
  } catch (err) {
    // Write the error message and stack to file but don't exit so the file is readable
    fs.writeFileSync(outFile, JSON.stringify({ success: false, message: err.message, stack: err.stack }, null, 2));
  }
})();

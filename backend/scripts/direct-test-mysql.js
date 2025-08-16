const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const outFile = path.join(__dirname, 'direct-test-mysql-result.json');
(async () => {
  try {
    const mysql = require('mysql2/promise');
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'school_management',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0
    });
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    fs.writeFileSync(outFile, JSON.stringify({ success: true, message: 'Connected' }, null, 2));
  } catch (err) {
    fs.writeFileSync(outFile, JSON.stringify({ success: false, message: err.message, stack: err.stack }, null, 2));
  }
})();

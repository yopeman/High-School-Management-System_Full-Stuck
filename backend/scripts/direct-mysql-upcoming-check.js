const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  try {
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'school_management',
      port: process.env.DB_PORT || 3306,
      waitForConnections: true,
      connectionLimit: 5,
    });

    const limit = 50;
    const [rows] = await pool.execute(`
      SELECT 
        id,
        name,
        date,
        type,
        description,
        created_at
      FROM holidays
      WHERE date >= CURDATE()
      ORDER BY date ASC
      LIMIT ?
    `, [parseInt(limit)]);

    console.log('Query returned', rows.length, 'rows');
    console.dir(rows, { depth: null });
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error running direct SQL:', err);
    process.exit(2);
  }
})();

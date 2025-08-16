const { pool } = require('../config/database');

(async () => {
  try {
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
    console.log(rows);
    process.exit(0);
  } catch (err) {
    console.error('Error running query:', err);
    process.exit(2);
  }
})();

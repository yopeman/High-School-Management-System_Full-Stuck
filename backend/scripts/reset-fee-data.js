const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function resetFeeData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🗑️ Resetting fee management data...');
    
    // Clear existing fee data (in reverse order of dependencies)
    await connection.execute('DELETE FROM payment_documents WHERE id > 0');
    await connection.execute('DELETE FROM payments WHERE id > 0');
    await connection.execute('DELETE FROM student_fees WHERE id > 0');
    
    console.log('✅ Cleared existing payment data');
    
    // Reset auto increment counters
    await connection.execute('ALTER TABLE payment_documents AUTO_INCREMENT = 1');
    await connection.execute('ALTER TABLE payments AUTO_INCREMENT = 1');
    await connection.execute('ALTER TABLE student_fees AUTO_INCREMENT = 1');
    
    console.log('✅ Reset auto increment counters');
    
    console.log('🎉 Fee data reset completed successfully!');
    
  } catch (error) {
    console.error('❌ Fee data reset failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run if called directly
if (require.main === module) {
  resetFeeData()
    .then(() => {
      console.log('Fee data reset completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fee data reset failed:', error);
      process.exit(1);
    });
}

module.exports = { resetFeeData };

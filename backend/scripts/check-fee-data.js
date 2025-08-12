const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function checkFeeData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔍 Checking fee management data...');
    
    // Check fee structure
    const [feeStructures] = await connection.execute('SELECT COUNT(*) as count FROM fee_structure');
    console.log(`📊 Fee structures: ${feeStructures[0].count}`);
    
    // Check student fees
    const [studentFees] = await connection.execute('SELECT COUNT(*) as count FROM student_fees');
    console.log(`💰 Student fees assigned: ${studentFees[0].count}`);
    
    // Check payments
    const [payments] = await connection.execute('SELECT COUNT(*) as count FROM payments');
    console.log(`💳 Payment records: ${payments[0].count}`);
    
    // Check parent users
    const [parents] = await connection.execute(`SELECT COUNT(*) as count FROM users WHERE role = 'parent'`);
    console.log(`👨‍👩‍👧 Parent accounts: ${parents[0].count}`);
    
    // Check students with parents
    const [studentsWithParents] = await connection.execute(`
      SELECT COUNT(*) as count FROM students s 
      WHERE s.parent_id IS NOT NULL
    `);
    console.log(`🎓 Students with parents: ${studentsWithParents[0].count}`);
    
    // Show sample fee records for debugging
    console.log('\n📋 Sample fee records:');
    const [sampleRecords] = await connection.execute(`
      SELECT 
        sf.id,
        u_student.name as student_name,
        u_parent.name as parent_name,
        sf.final_fee_amount,
        sf.status
      FROM student_fees sf
      JOIN students s ON sf.student_id = s.id
      JOIN users u_student ON s.user_id = u_student.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      LIMIT 5
    `);
    
    if (sampleRecords.length === 0) {
      console.log('❌ No fee records found in student_fees table');
    } else {
      sampleRecords.forEach(record => {
        console.log(`  - ${record.student_name} (Parent: ${record.parent_name || 'None'}) - ETB ${record.final_fee_amount} - ${record.status}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error checking fee data:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run if called directly
if (require.main === module) {
  checkFeeData()
    .then(() => {
      console.log('\n✅ Fee data check completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fee data check failed:', error);
      process.exit(1);
    });
}

module.exports = { checkFeeData };

require('dotenv').config();
const { pool } = require('../config/database');

async function testFeeRecords() {
  try {
    console.log('🧪 Testing Fee Records API...\n');
    
    const connection = await pool.getConnection();
    
    // Test the exact query used in the fee records endpoint
    console.log('📋 Testing fee records query...');
    
    const [feeRecords] = await connection.execute(`
      SELECT 
        sf.id,
        sf.student_id,
        sf.total_fee_amount,
        sf.discount_amount,
        sf.final_fee_amount,
        sf.due_date,
        sf.status,
        u_student.name as student_name,
        u_student.email as student_email,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone,
        s.roll_number,
        c.name as class_name,
        COALESCE(paid_amount.total_paid, 0) as paid_amount,
        (sf.final_fee_amount - COALESCE(paid_amount.total_paid, 0)) as pending_amount
      FROM student_fees sf
      JOIN students s ON sf.student_id = s.id
      JOIN users u_student ON s.user_id = u_student.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN (
        SELECT 
          student_fee_id,
          SUM(amount) as total_paid
        FROM payments 
        WHERE status = 'approved'
        GROUP BY student_fee_id
      ) paid_amount ON sf.id = paid_amount.student_fee_id
      ORDER BY sf.created_at DESC
      LIMIT 10 OFFSET 0
    `);
    
    console.log(`✅ Fee records query successful. Found ${feeRecords.length} records.\n`);
    
    if (feeRecords.length > 0) {
      console.log('📊 Sample fee record:');
      console.log(JSON.stringify(feeRecords[0], null, 2));
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Fee records test failed:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    
    if (error.code) {
      console.error('Database error code:', error.code);
    }
  }
}

testFeeRecords();

require('dotenv').config();
const { pool } = require('../config/database');

async function testRecentTransactions() {
  try {
    console.log('🧪 Testing Recent Transactions API...\n');
    
    const connection = await pool.getConnection();
    
    // Test the exact query used in the Recent Transactions
    console.log('📋 Running Recent Transactions query...');
    const [recentTransactions] = await connection.execute(`
      SELECT 
        p.id,
        p.amount,
        p.payment_method,
        p.payment_date,
        p.status,
        p.approval_status,
        p.receipt_number,
        p.notes,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone
      FROM payments p
      JOIN student_fees sf ON p.student_fee_id = sf.id
      JOIN students s ON sf.student_id = s.id
      JOIN users u_parent ON s.parent_id = u_parent.id
      WHERE u_parent.role = 'parent'
      ORDER BY p.payment_date DESC
      LIMIT 10
    `);
    
    console.log(`✅ Query executed successfully. Found ${recentTransactions.length} transactions.\n`);
    
    if (recentTransactions.length > 0) {
      console.log('📊 Sample transaction data:');
      const sample = recentTransactions[0];
      console.log(JSON.stringify(sample, null, 2));
      
      console.log('\n🔍 Data structure verification:');
      console.log(`- Has parent_name: ${!!sample.parent_name} ✅`);
      console.log(`- Has parent_email: ${!!sample.parent_email} ✅`);
      console.log(`- Has parent_phone: ${!!sample.parent_phone} ✅`);
      console.log(`- Has student_name: ${!!sample.student_name} ❌ (Should be undefined)`);
      console.log(`- Has class_name: ${!!sample.class_name} ❌ (Should be undefined)`);
      
      // Check for any student-related fields
      const studentFields = Object.keys(sample).filter(key => 
        key.includes('student') || key.includes('class') || key.includes('roll')
      );
      
      if (studentFields.length === 0) {
        console.log('✅ No student-related fields found in the response');
      } else {
        console.log('❌ Found student-related fields:', studentFields);
      }
    } else {
      console.log('⚠️ No transactions found in the database');
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testRecentTransactions();

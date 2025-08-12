require('dotenv').config();
const { pool } = require('../config/database');

async function testFeesEndpoints() {
  try {
    console.log('🧪 Testing Fees Endpoints...\n');
    
    const connection = await pool.getConnection();
    
    // Test 1: Check if tables exist and have data
    console.log('📋 Test 1: Checking table existence and data...');
    
    const [tables] = await connection.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE()
      AND table_name IN ('users', 'students', 'student_fees', 'payments', 'classes')
    `);
    
    console.log('✅ Available tables:', tables.map(t => t.table_name));
    
    // Test 2: Check if we have admin users
    console.log('\n📋 Test 2: Checking admin users...');
    const [adminUsers] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE role = "admin"');
    console.log(`✅ Admin users found: ${adminUsers[0].count}`);
    
    // Test 3: Check if we have fee data
    console.log('\n📋 Test 3: Checking fee data...');
    const [feeCount] = await connection.execute('SELECT COUNT(*) as count FROM student_fees');
    console.log(`✅ Fee records found: ${feeCount[0].count}`);
    
    // Test 4: Check if we have payment data
    console.log('\n📋 Test 4: Checking payment data...');
    const [paymentCount] = await connection.execute('SELECT COUNT(*) as count FROM payments');
    console.log(`✅ Payment records found: ${paymentCount[0].count}`);
    
    // Test 5: Check if created_at column exists in student_fees
    console.log('\n📋 Test 5: Checking student_fees table structure...');
    const [columns] = await connection.execute('DESCRIBE student_fees');
    const hasCreatedAt = columns.some(col => col.Field === 'created_at');
    console.log(`✅ created_at column exists: ${hasCreatedAt ? 'Yes' : 'No'}`);
    
    if (!hasCreatedAt) {
      console.log('⚠️  WARNING: created_at column missing! This will cause the ORDER BY clause to fail.');
    }
    
    // Test 6: Test the exact query from the overview endpoint
    console.log('\n📋 Test 6: Testing overview query...');
    try {
      const [overviewStats] = await connection.execute(`
        SELECT 
          COUNT(DISTINCT sf.student_id) as total_students,
          SUM(sf.final_fee_amount) as total_expected_revenue,
          SUM(CASE WHEN p.status = 'approved' THEN p.amount ELSE 0 END) as total_collected,
          COUNT(CASE WHEN sf.status = 'paid' THEN 1 END) as fully_paid_students,
          COUNT(CASE WHEN sf.status = 'partial' THEN 1 END) as partial_paid_students,
          COUNT(CASE WHEN sf.status = 'pending' THEN 1 END) as pending_students,
          COUNT(CASE WHEN sf.status = 'overdue' THEN 1 END) as overdue_students
        FROM student_fees sf
        LEFT JOIN payments p ON sf.id = p.student_fee_id
      `);
      console.log('✅ Overview query successful:', overviewStats[0]);
    } catch (error) {
      console.error('❌ Overview query failed:', error.message);
    }
    
    // Test 7: Test the exact query from the records endpoint
    console.log('\n📋 Test 7: Testing records query...');
    try {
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
        ORDER BY sf.id DESC
        LIMIT 5
      `);
      console.log(`✅ Records query successful. Found ${feeRecords.length} records.`);
      if (feeRecords.length > 0) {
        console.log('📊 Sample record:', JSON.stringify(feeRecords[0], null, 2));
      }
    } catch (error) {
      console.error('❌ Records query failed:', error.message);
      console.error('Error details:', error.stack);
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testFeesEndpoints();

require('dotenv').config();
const { pool } = require('../config/database');

async function debugRecentTransactions() {
  try {
    console.log('🔍 Debugging Recent Transactions...\n');
    
    const connection = await pool.getConnection();
    
    // Check the current Recent Transactions query
    console.log('📋 Step 1: Running the Recent Transactions query...');
    const [recentTransactions] = await connection.execute(`
      SELECT 
        p.id,
        p.amount,
        p.payment_method,
        p.payment_date,
        p.status,
        p.approval_status,
        p.receipt_number,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone,
        s.parent_id as debug_parent_id
      FROM payments p
      JOIN student_fees sf ON p.student_fee_id = sf.id
      JOIN students s ON sf.student_id = s.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      ORDER BY p.payment_date DESC
      LIMIT 10
    `);
    
    console.log('Recent Transactions Result:', JSON.stringify(recentTransactions, null, 2));
    
    // Check if there are any payments at all
    console.log('\n📋 Step 2: Checking if there are any payments...');
    const [paymentsCount] = await connection.execute('SELECT COUNT(*) as count FROM payments');
    console.log(`Total payments in database: ${paymentsCount[0].count}`);
    
    // Check if there are any students with parent_id
    console.log('\n📋 Step 3: Checking students with parent_id...');
    const [studentsWithParent] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM students 
      WHERE parent_id IS NOT NULL
    `);
    console.log(`Students with parent_id: ${studentsWithParent[0].count}`);
    
    // Check if there are any parent users
    console.log('\n📋 Step 4: Checking parent users...');
    const [parentUsers] = await connection.execute(`
      SELECT COUNT(*) as count 
      FROM users 
      WHERE role = 'parent'
    `);
    console.log(`Users with role 'parent': ${parentUsers[0].count}`);
    
    // Check a sample of students and their parent relationships
    console.log('\n📋 Step 5: Sample student-parent relationships...');
    const [sampleRelationships] = await connection.execute(`
      SELECT 
        s.id as student_id,
        s.parent_id,
        u_student.name as student_name,
        u_parent.name as parent_name,
        u_parent.role as parent_role
      FROM students s
      JOIN users u_student ON s.user_id = u_student.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      LIMIT 5
    `);
    
    console.log('Sample relationships:', JSON.stringify(sampleRelationships, null, 2));
    
    connection.release();
    
  } catch (error) {
    console.error('Error debugging recent transactions:', error);
  }
}

debugRecentTransactions();

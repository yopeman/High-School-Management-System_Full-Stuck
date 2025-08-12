const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');

const { pool } = require('../config/database');

async function populateFeeData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('👨‍👩‍👧‍👦 Populating fee management data...');
    
    // First, check existing students
    const [students] = await connection.execute(`
      SELECT s.id, s.user_id, s.roll_number, s.parent_id, s.grade, s.class_id,
             u.name as student_name, u.email as student_email,
             c.grade as class_grade, c.name as class_name
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON s.class_id = c.id
    `);
    
    console.log(`📊 Found ${students.length} students`);
    
    if (students.length === 0) {
      console.log('❌ No students found. Please run the student setup script first.');
      return;
    }
    
    // Create parent users for students who don't have parents
    console.log('👨‍👩‍👧 Creating parent accounts...');
    const parentNames = [
      'Robert Johnson', 'Maria Garcia', 'David Wilson', 'Sarah Brown',
      'Michael Davis', 'Jennifer Miller', 'William Jones', 'Linda Taylor',
      'Richard Anderson', 'Patricia Thomas', 'Charles Jackson', 'Elizabeth White',
      'Joseph Harris', 'Barbara Martin', 'Thomas Thompson', 'Susan Garcia'
    ];
    
    let parentCount = 0;
    const salt = await bcrypt.genSalt(10);
    
    for (const [index, student] of students.entries()) {
      if (!student.parent_id) {
        // Create a parent for this student
        const parentName = parentNames[index % parentNames.length];
        const parentEmail = `parent.${student.roll_number.toLowerCase()}@school.com`;
        const hashedPassword = await bcrypt.hash('parent123', salt);
        
        // Check if parent email already exists
        const [existingParent] = await connection.execute(
          'SELECT id FROM users WHERE email = ?', [parentEmail]
        );
        
        let parentId;
        if (existingParent.length > 0) {
          parentId = existingParent[0].id;
        } else {
          // Create parent user
          const [parentResult] = await connection.execute(`
            INSERT INTO users (name, email, password, role, phone) 
            VALUES (?, ?, ?, 'parent', ?)
          `, [parentName, parentEmail, hashedPassword, `+1-555-${String(1000 + index).padStart(4, '0')}`]);
          
          parentId = parentResult.insertId;
          parentCount++;
        }
        
        // Update student's parent_id
        await connection.execute(
          'UPDATE students SET parent_id = ? WHERE id = ?',
          [parentId, student.id]
        );
      }
    }
    
    console.log(`✅ Created ${parentCount} new parent accounts`);
    
    // Get fee structures
    const [feeStructures] = await connection.execute(`
      SELECT * FROM fee_structure WHERE academic_year = ?
    `, ['2025-2026']);
    
    // Create student fees for each student
    console.log('💰 Assigning fees to students...');
    let feeAssignments = 0;
    
    // Refresh student data with parent info
    const [updatedStudents] = await connection.execute(`
      SELECT s.id, s.user_id, s.roll_number, s.parent_id, s.grade, s.class_id,
             u.name as student_name, u.email as student_email,
             c.grade as class_grade, c.name as class_name,
             p.name as parent_name, p.email as parent_email
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN users p ON s.parent_id = p.id
    `);
    
    for (const student of updatedStudents) {
      // Find matching fee structure
      const feeStructure = feeStructures.find(fs => 
        fs.grade === student.class_grade || fs.grade === student.grade
      );
      
      if (feeStructure) {
        // Calculate due date (3 months from now)
        const dueDate = new Date();
        dueDate.setMonth(dueDate.getMonth() + 3);
        
        // Random discount for some students (0-20%)
        const discountPercent = Math.random() < 0.3 ? Math.floor(Math.random() * 21) : 0;
        const discountAmount = Math.round(feeStructure.total_annual_fee * discountPercent / 100);
        
        await connection.execute(`
          INSERT INTO student_fees (
            student_id, fee_structure_id, academic_year, 
            total_fee_amount, discount_amount, due_date, status
          ) VALUES (?, ?, ?, ?, ?, ?, 'pending')
          ON DUPLICATE KEY UPDATE
          total_fee_amount = VALUES(total_fee_amount),
          discount_amount = VALUES(discount_amount),
          due_date = VALUES(due_date)
        `, [
          student.id, feeStructure.id, '2025-2026',
          feeStructure.total_annual_fee, discountAmount, 
          dueDate.toISOString().slice(0, 10)
        ]);
        
        feeAssignments++;
      }
    }
    
    console.log(`✅ Assigned fees to ${feeAssignments} students`);
    
    // Create some sample payments with different statuses
    console.log('💳 Creating sample payments...');
    const [studentFees] = await connection.execute(`
      SELECT sf.id, sf.student_id, sf.final_fee_amount, s.roll_number,
             u.name as student_name, p.name as parent_name
      FROM student_fees sf
      JOIN students s ON sf.student_id = s.id
      JOIN users u ON s.user_id = u.id
      LEFT JOIN users p ON s.parent_id = p.id
      LIMIT 10
    `);
    
    const paymentMethods = ['bank_transfer', 'credit_card', 'debit_card', 'online', 'check'];
    const paymentStatuses = ['pending', 'approved', 'rejected'];
    const approvalStatuses = ['pending_approval', 'approved', 'rejected'];
    
    let paymentCount = 0;
    for (const [index, studentFee] of studentFees.entries()) {
      // Create 1-3 payments per student
      const numPayments = Math.floor(Math.random() * 3) + 1;
      const feePerPayment = Math.round(studentFee.final_fee_amount / numPayments);
      
      for (let i = 0; i < numPayments; i++) {
        const paymentDate = new Date();
        paymentDate.setDate(paymentDate.getDate() - Math.floor(Math.random() * 30));
        
        const method = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
        const amount = i === numPayments - 1 ? 
          studentFee.final_fee_amount - (feePerPayment * (numPayments - 1)) : feePerPayment;
        
        // 70% approved, 20% pending, 10% rejected
        let approvalStatus, status, approvedBy = null, approvedAt = null, rejectionReason = null;
        const rand = Math.random();
        
        if (rand < 0.7) {
          approvalStatus = 'approved';
          status = 'approved';
          approvedBy = 1; // Admin user
          approvedAt = new Date(paymentDate.getTime() + 24 * 60 * 60 * 1000); // Next day
        } else if (rand < 0.9) {
          approvalStatus = 'pending_approval';
          status = 'pending';
        } else {
          approvalStatus = 'rejected';
          status = 'rejected';
          approvedBy = 1;
          approvedAt = new Date(paymentDate.getTime() + 24 * 60 * 60 * 1000);
          rejectionReason = 'Invalid bank details provided';
        }
        
        const receiptNumber = `RCP${String(paymentCount + 1).padStart(6, '0')}`;
        const transactionId = method === 'online' ? `TXN${Date.now()}${Math.floor(Math.random() * 1000)}` : null;
        
        await connection.execute(`
          INSERT INTO payments (
            student_fee_id, payment_method, amount, transaction_id, payment_date,
            status, approval_status, approved_by, approved_at, rejection_reason,
            receipt_number, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          studentFee.id, method, amount, transactionId, paymentDate,
          status, approvalStatus, approvedBy, approvedAt, rejectionReason,
          receiptNumber, `Payment ${i + 1} of ${numPayments} for ${studentFee.student_name}`
        ]);
        
        paymentCount++;
      }
    }
    
    console.log(`✅ Created ${paymentCount} sample payments`);
    
    // Update student fee statuses based on payments
    console.log('🔄 Updating fee payment statuses...');
    await connection.execute(`
      UPDATE student_fees sf
      SET status = CASE
        WHEN (
          SELECT COALESCE(SUM(amount), 0) 
          FROM payments p 
          WHERE p.student_fee_id = sf.id AND p.status = 'approved'
        ) >= sf.final_fee_amount THEN 'paid'
        WHEN (
          SELECT COALESCE(SUM(amount), 0) 
          FROM payments p 
          WHERE p.student_fee_id = sf.id AND p.status = 'approved'
        ) > 0 THEN 'partial'
        WHEN sf.due_date < CURDATE() THEN 'overdue'
        ELSE 'pending'
      END
    `);
    
    // Display summary
    console.log('\n📊 Fee Management Summary:');
    
    const [feeSummary] = await connection.execute(`
      SELECT 
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT s.parent_id) as total_parents,
        COUNT(sf.id) as total_fee_assignments,
        COUNT(p.id) as total_payments,
        SUM(CASE WHEN sf.status = 'paid' THEN 1 ELSE 0 END) as paid_fees,
        SUM(CASE WHEN sf.status = 'partial' THEN 1 ELSE 0 END) as partial_fees,
        SUM(CASE WHEN sf.status = 'pending' THEN 1 ELSE 0 END) as pending_fees,
        SUM(CASE WHEN sf.status = 'overdue' THEN 1 ELSE 0 END) as overdue_fees
      FROM students s
      LEFT JOIN student_fees sf ON s.id = sf.student_id
      LEFT JOIN payments p ON sf.id = p.student_fee_id
    `);
    
    const summary = feeSummary[0];
    console.log(`👥 Students: ${summary.total_students}`);
    console.log(`👨‍👩‍👧 Parents: ${summary.total_parents}`);
    console.log(`💰 Fee Assignments: ${summary.total_fee_assignments}`);
    console.log(`💳 Payments: ${summary.total_payments}`);
    console.log(`✅ Paid: ${summary.paid_fees}`);
    console.log(`🟡 Partial: ${summary.partial_fees}`);
    console.log(`⏳ Pending: ${summary.pending_fees}`);
    console.log(`🔴 Overdue: ${summary.overdue_fees}`);
    
    const [paymentSummary] = await connection.execute(`
      SELECT 
        approval_status,
        COUNT(*) as count,
        SUM(amount) as total_amount
      FROM payments
      GROUP BY approval_status
    `);
    
    console.log('\n💳 Payment Approval Status:');
    paymentSummary.forEach(row => {
      console.log(`  ${row.approval_status}: ${row.count} payments (₹${Math.round(row.total_amount)})`);
    });
    
    console.log('\n🎉 Fee data population completed successfully!');
    
  } catch (error) {
    console.error('❌ Fee data population failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run if called directly
if (require.main === module) {
  populateFeeData()
    .then(() => {
      console.log('Fee data population completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fee data population failed:', error);
      process.exit(1);
    });
}

module.exports = { populateFeeData };

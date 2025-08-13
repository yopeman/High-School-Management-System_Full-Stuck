const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get fee overview dashboard data
// @route   GET /api/fees/overview
// @access  Private (Admin)
router.get('/overview', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('🔄 Fee overview request received');
    const connection = await pool.getConnection();
    console.log('✅ Database connection acquired');
    
    try {
      // Get overall fee statistics
      console.log('📊 Executing overall stats query...');
      const [overallStats] = await connection.execute(`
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
      console.log('✅ Overall stats query successful:', overallStats[0]);
      
      // Get pending payments for approval
      console.log('📊 Executing pending payments query...');
      const [pendingPayments] = await connection.execute(`
        SELECT COUNT(*) as pending_approvals
        FROM payments 
        WHERE approval_status = 'pending_approval'
      `);
      console.log('✅ Pending payments query successful:', pendingPayments[0]);
      
      // Get recent transactions - PARENT ONLY DATA
      console.log('📊 Executing recent transactions query...');
      const [recentTransactions] = await connection.execute(`
        SELECT 
          p.id,
          p.amount,
          p.payment_method,
          p.payment_date,
          p.status,
          p.approval_status,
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
      console.log(`✅ Recent transactions query successful. Found ${recentTransactions.length} transactions`);
      
      connection.release();
      console.log('✅ Database connection released');
      
      const stats = overallStats[0];
      const totalPending = stats.total_expected_revenue - stats.total_collected;
      const collectionRate = stats.total_expected_revenue > 0 ? 
        (stats.total_collected / stats.total_expected_revenue * 100) : 0;
      
      // Calculate pending students count
      const pendingStudentsCount = stats.pending_students + stats.partial_paid_students;
      
      const responseData = {
        success: true,
        data: {
          overview: {
            totalStudents: stats.total_students || 0,
            totalExpectedRevenue: stats.total_expected_revenue || 0,
            totalCollected: stats.total_collected || 0,
            totalPending: totalPending || 0,
            collectionRate: Math.round(collectionRate * 10) / 10,
            fullyPaidStudents: stats.fully_paid_students || 0,
            partialPaidStudents: stats.partial_paid_students || 0,
            pendingStudents: pendingStudentsCount || 0,
            overdueStudents: stats.overdue_students || 0,
            pendingApprovals: pendingPayments[0]?.pending_approvals || 0
          },
          recentTransactions
        }
      };
      
      console.log('✅ Sending successful response');
      res.json(responseData);
      
    } catch (dbError) {
      connection.release();
      console.error('❌ Database query error:', dbError);
      throw dbError;
    }
    
  } catch (error) {
    console.error('❌ Fee overview error:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    
    // Check if it's a database connection issue
    if (error.code) {
      console.error('Database error code:', error.code);
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get fee records with search and filter
// @route   GET /api/fees/records
// @access  Private (Admin)
router.get('/records', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('🔄 Fee records request received');
    console.log('📋 Query parameters:', req.query);
    
    const { search, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    
    console.log('📊 Processed parameters:', { search, status, page, limit, offset });
    
    let whereClause = "";
    const queryParams = [];
    
    // Only add WHERE clause if we have filters
    if (search || (status && status !== 'all')) {
      whereClause = "WHERE ";
      const conditions = [];
      
      if (search) {
        conditions.push("(u_student.name LIKE ? OR u_parent.name LIKE ? OR s.roll_number LIKE ?)");
        const searchTerm = `%${search}%`;
        queryParams.push(searchTerm, searchTerm, searchTerm);
      }
      
      if (status && status !== 'all') {
        if (conditions.length > 0) conditions.push("AND");
        conditions.push("sf.status = ?");
        queryParams.push(status);
      }
      
      whereClause += conditions.join(" ");
    }
    
    console.log('📋 Where clause:', whereClause);
    console.log('📋 Query parameters:', queryParams);
    
    const connection = await pool.getConnection();
    console.log('✅ Database connection acquired for records');
    
    try {
      // Get fee records with search and filter - FULL VERSION
      console.log('📊 Executing full fee records query...');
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
          c.name as grade,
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
        ${whereClause}
        ORDER BY sf.id DESC
        LIMIT ? OFFSET ?
      `, [...queryParams, parseInt(limit), parseInt(offset)]);
      
      console.log(`✅ Fee records query successful. Found ${feeRecords.length} records`);
      
      // Get total count for pagination
      console.log('📊 Executing count query...');
      const [countResult] = await connection.execute(`
        SELECT COUNT(*) as total
        FROM student_fees sf
        JOIN students s ON sf.student_id = s.id
        JOIN users u_student ON s.user_id = u_student.id
        LEFT JOIN users u_parent ON s.parent_id = u_parent.id
        LEFT JOIN classes c ON s.class_id = c.id
        ${whereClause}
      `, queryParams);
      
      console.log('✅ Count query successful:', countResult[0]);
      
      connection.release();
      console.log('✅ Database connection released for records');
      
      const responseData = {
        success: true,
        data: {
          records: feeRecords,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: countResult[0].total,
            pages: Math.ceil(countResult[0].total / limit)
          }
        }
      };
      
      console.log('✅ Sending successful records response');
      res.json(responseData);
      
    } catch (dbError) {
      connection.release();
      console.error('❌ Database query error in records:', dbError);
      console.error('Error details:', dbError.message);
      console.error('Error stack:', dbError.stack);
      throw dbError;
    }
    
  } catch (error) {
    console.error('❌ Get fee records error:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
    
    // Check if it's a database connection issue
    if (error.code) {
      console.error('Database error code:', error.code);
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get payments pending approval
// @route   GET /api/fees/pending-approvals
// @access  Private (Admin)
router.get('/pending-approvals', protect, authorize('admin'), async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get payments pending approval with parent information
    // Note: Parent data is retrieved from the users table via students.parent_id
    // This ensures consistency with the user management system
    const [pendingPayments] = await connection.execute(`
      SELECT 
        p.id,
        p.amount,
        p.payment_method,
        p.payment_date,
        p.transaction_id,
        p.id as created_at,
        u_student.name as student_name,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone,
        s.roll_number,
        c.name as class_name,
        sf.final_fee_amount,
        paid_amount.total_paid as already_paid
      FROM payments p
      JOIN student_fees sf ON p.student_fee_id = sf.id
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
      WHERE p.approval_status = 'pending_approval'
      ORDER BY p.id ASC
    `);
    
    connection.release();
    
    res.json({
      success: true,
      data: pendingPayments
    });
    
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Approve or reject payment
// @route   PUT /api/fees/payments/:id/approve
// @access  Private (Admin)
router.put('/payments/:id/approve', protect, authorize('admin'), [
  body('action').isIn(['approve', 'reject']).withMessage('Action must be approve or reject'),
  body('rejectionReason').optional().notEmpty().withMessage('Rejection reason is required when rejecting')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const { id } = req.params;
    const { action, rejectionReason } = req.body;
    const adminId = req.user.id;
    
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
      // Check if payment exists and is pending approval
      const [payments] = await connection.execute(`
        SELECT p.*, sf.student_id, sf.final_fee_amount
        FROM payments p
        JOIN student_fees sf ON p.student_fee_id = sf.id
        WHERE p.id = ? AND p.approval_status = 'pending_approval'
      `, [id]);
      
      if (payments.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          error: 'Payment not found or already processed'
        });
      }
      
      const payment = payments[0];
      
      if (action === 'approve') {
        // Approve the payment
        await connection.execute(`
          UPDATE payments 
          SET status = 'approved', 
              approval_status = 'approved',
              approved_by = ?,
              approved_at = NOW()
          WHERE id = ?
        `, [adminId, id]);
        
        // Update student fee status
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
          WHERE id = ?
        `, [payment.student_fee_id]);
        
      } else {
        // Reject the payment
        await connection.execute(`
          UPDATE payments 
          SET status = 'rejected', 
              approval_status = 'rejected',
              approved_by = ?,
              approved_at = NOW(),
              rejection_reason = ?
          WHERE id = ?
        `, [adminId, rejectionReason, id]);
      }
      
      await connection.commit();
      
      res.json({
        success: true,
        message: `Payment ${action}d successfully`
      });
      
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('Payment approval error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get payment history for a student
// @route   GET /api/fees/student/:studentId/payments
// @access  Private (Admin, Parent with own student)
router.get('/student/:studentId/payments', protect, async (req, res) => {
  try {
    const { studentId } = req.params;
    const connection = await pool.getConnection();
    
    // Check if user has permission to view this student's payments
    if (req.user.role === 'parent') {
      const [studentCheck] = await connection.execute(
        'SELECT id FROM students WHERE id = ? AND parent_id = ?',
        [studentId, req.user.id]
      );
      
      if (studentCheck.length === 0) {
        connection.release();
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
    }
    
    const [payments] = await connection.execute(`
      SELECT 
        p.id,
        p.amount,
        p.payment_method,
        p.payment_date,
        p.status,
        p.approval_status,
        p.transaction_id,
        p.receipt_number,
        p.notes,
        p.rejection_reason,
        admin.name as approved_by_name
      FROM payments p
      JOIN student_fees sf ON p.student_fee_id = sf.id
      LEFT JOIN users admin ON p.approved_by = admin.id
      WHERE sf.student_id = ?
      ORDER BY p.payment_date DESC
    `, [studentId]);
    
    connection.release();
    
    res.json({
      success: true,
      data: payments
    });
    
  } catch (error) {
    console.error('Get student payments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create a new payment (Parent only)
// @route   POST /api/fees/payments
// @access  Private (Parent only)
router.post('/payments', protect, authorize('parent'), [
  body('student_fee_id').isInt().withMessage('Student fee ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Valid amount is required'),
  body('payment_method').isIn(['cash', 'bank_transfer', 'credit_card', 'debit_card', 'check', 'online']).withMessage('Valid payment method is required'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { student_fee_id, amount, payment_method, notes } = req.body;
    const parentId = req.user.id;

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Verify that the student fee belongs to a student whose parent is the current user
      const [studentFeeCheck] = await connection.execute(`
        SELECT sf.id, sf.final_fee_amount, sf.status, s.parent_id, u_student.name as student_name
        FROM student_fees sf
        JOIN students s ON sf.student_id = s.id
        JOIN users u_student ON s.user_id = u_student.id
        WHERE sf.id = ? AND s.parent_id = ?
      `, [student_fee_id, parentId]);

      if (studentFeeCheck.length === 0) {
        await connection.rollback();
        connection.release();
        return res.status(403).json({
          success: false,
          error: 'Access denied. You can only make payments for your own students.'
        });
      }

      const studentFee = studentFeeCheck[0];

      // Check if the amount is valid
      if (amount <= 0) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({
          success: false,
          error: 'Payment amount must be greater than zero'
        });
      }

      // Generate unique receipt number
      const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

      // Create the payment record
      const [paymentResult] = await connection.execute(`
        INSERT INTO payments (
          student_fee_id, 
          payment_method, 
          amount, 
          payment_date, 
          status, 
          approval_status, 
          receipt_number, 
          notes
        ) VALUES (?, ?, ?, NOW(), 'pending', 'pending_approval', ?, ?)
      `, [student_fee_id, payment_method, amount, receiptNumber, notes || null]);

      const paymentId = paymentResult.insertId;

      // Get the created payment details
      const [newPayment] = await connection.execute(`
        SELECT 
          p.id,
          p.amount,
          p.payment_method,
          p.payment_date,
          p.status,
          p.approval_status,
          p.receipt_number,
          p.notes,
          sf.final_fee_amount,
          u_student.name as student_name,
          u_parent.name as parent_name
        FROM payments p
        JOIN student_fees sf ON p.student_fee_id = sf.id
        JOIN students s ON sf.student_id = s.id
        JOIN users u_student ON s.user_id = u_student.id
        JOIN users u_parent ON s.parent_id = u_parent.id
        WHERE p.id = ?
      `, [paymentId]);

      await connection.commit();
      connection.release();

      res.status(201).json({
        success: true,
        message: 'Payment submitted successfully and is pending approval',
        data: newPayment[0]
      });

    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }

  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;

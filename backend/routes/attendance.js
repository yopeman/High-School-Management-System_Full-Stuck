const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private (Admin, Teacher)
router.get('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { class_id, date, student_id } = req.query;
    let query = `
      SELECT 
        a.id,
        a.student_id,
        a.class_id,
        a.date,
        a.status,
        a.notes,
        a.created_at,
        s.roll_number,
        u.name as student_name,
        c.name as class_name,
        c.grade
      FROM attendance a
      LEFT JOIN students s ON a.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON a.class_id = c.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (class_id) {
      query += ' AND a.class_id = ?';
      queryParams.push(class_id);
    }

    if (date) {
      query += ' AND a.date = ?';
      queryParams.push(date);
    }

    if (student_id) {
      query += ' AND a.student_id = ?';
      queryParams.push(student_id);
    }

    query += ' ORDER BY a.date DESC, u.name';

    const [attendance] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get attendance for a specific student
// @route   GET /api/attendance/student/:studentId
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { start_date, end_date } = req.query;

    // Check if user is authorized to access this student's attendance
    if (req.user.role === 'student') {
      const [studentCheck] = await pool.execute(
        'SELECT user_id FROM students WHERE id = ?',
        [studentId]
      );
      
      if (studentCheck.length === 0 || studentCheck[0].user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this student\'s attendance'
        });
      }
    } else if (req.user.role === 'parent') {
      const [studentCheck] = await pool.execute(
        'SELECT parent_id FROM students WHERE id = ?',
        [studentId]
      );
      
      if (studentCheck.length === 0 || studentCheck[0].parent_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this student\'s attendance'
        });
      }
    } else if (!['admin', 'teacher'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access attendance data'
      });
    }

    let query = `
      SELECT 
        a.id,
        a.student_id,
        a.class_id,
        a.date,
        a.status,
        a.notes,
        a.created_at,
        c.name as class_name,
        c.grade
      FROM attendance a
      LEFT JOIN classes c ON a.class_id = c.id
      WHERE a.student_id = ?
    `;
    const queryParams = [studentId];

    if (start_date) {
      query += ' AND a.date >= ?';
      queryParams.push(start_date);
    }

    if (end_date) {
      query += ' AND a.date <= ?';
      queryParams.push(end_date);
    }

    query += ' ORDER BY a.date DESC';

    const [attendance] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Mark attendance
// @route   POST /api/attendance
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('student_id').isInt().withMessage('Student ID is required'),
  body('class_id').isInt().withMessage('Class ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('status').isIn(['present', 'absent', 'late']).withMessage('Valid status is required'),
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

    const { student_id, class_id, date, status, notes } = req.body;

    // Check if student exists
    const [students] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [student_id]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Check if class exists
    const [classes] = await pool.execute(
      'SELECT id FROM classes WHERE id = ?',
      [class_id]
    );

    if (classes.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Check if attendance already exists for this student, class, and date
    const [existingAttendance] = await pool.execute(
      'SELECT id FROM attendance WHERE student_id = ? AND class_id = ? AND date = ?',
      [student_id, class_id, date]
    );

    if (existingAttendance.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Attendance already marked for this student on this date'
      });
    }

    // Mark attendance
    const [result] = await pool.execute(`
      INSERT INTO attendance (student_id, class_id, date, status, notes, marked_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [student_id, class_id, date, status, notes || null, req.user.id]);

    // Get created attendance record
    const [newAttendance] = await pool.execute(`
      SELECT 
        a.id,
        a.student_id,
        a.class_id,
        a.date,
        a.status,
        a.notes,
        a.created_at,
        s.roll_number,
        u.name as student_name,
        c.name as class_name,
        c.grade
      FROM attendance a
      LEFT JOIN students s ON a.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON a.class_id = c.id
      WHERE a.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newAttendance[0]
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('status').isIn(['present', 'absent', 'late']).withMessage('Valid status is required'),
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

    const { id } = req.params;
    const { status, notes } = req.body;

    // Check if attendance record exists
    const [existingAttendance] = await pool.execute(
      'SELECT id FROM attendance WHERE id = ?',
      [id]
    );

    if (existingAttendance.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    // Update attendance
    await pool.execute(
      'UPDATE attendance SET status = ?, notes = ? WHERE id = ?',
      [status, notes || null, id]
    );

    // Get updated attendance record
    const [updatedAttendance] = await pool.execute(`
      SELECT 
        a.id,
        a.student_id,
        a.class_id,
        a.date,
        a.status,
        a.notes,
        a.created_at,
        s.roll_number,
        u.name as student_name,
        c.name as class_name,
        c.grade
      FROM attendance a
      LEFT JOIN students s ON a.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON a.class_id = c.id
      WHERE a.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedAttendance[0]
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if attendance record exists
    const [existingAttendance] = await pool.execute(
      'SELECT id FROM attendance WHERE id = ?',
      [id]
    );

    if (existingAttendance.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Attendance record not found'
      });
    }

    // Delete attendance record
    await pool.execute('DELETE FROM attendance WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




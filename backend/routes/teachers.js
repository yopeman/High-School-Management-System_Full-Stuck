const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const [teachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
    `);

    res.json({
      success: true,
      count: teachers.length,
      data: teachers
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single teacher
// @route   GET /api/teachers/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is requesting their own teacher data or is admin
    if (req.user.role === 'teacher') {
      const [teacherCheck] = await pool.execute(
        'SELECT user_id FROM teachers WHERE id = ?',
        [id]
      );
      
      if (teacherCheck.length === 0 || teacherCheck[0].user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this teacher data'
        });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access teacher data'
      });
    }

    const [teachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [id]);

    if (teachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    res.json({
      success: true,
      data: teachers[0]
    });
  } catch (error) {
    console.error('Get teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create teacher
// @route   POST /api/teachers
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('user_id').isInt().withMessage('User ID is required'),
  body('employee_id').notEmpty().withMessage('Employee ID is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('qualification').notEmpty().withMessage('Qualification is required'),
  body('experience_years').isInt({ min: 0 }).withMessage('Experience years must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      user_id,
      employee_id,
      subject,
      qualification,
      experience_years
    } = req.body;

    // Check if user exists and is a teacher
    const [users] = await pool.execute(
      'SELECT id, role FROM users WHERE id = ?',
      [user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (users[0].role !== 'teacher') {
      return res.status(400).json({
        success: false,
        error: 'User must have teacher role'
      });
    }

    // Check if employee ID already exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE employee_id = ?',
      [employee_id]
    );

    if (existingTeachers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Employee ID already exists'
      });
    }

    // Check if teacher already exists for this user
    const [existingTeacher] = await pool.execute(
      'SELECT id FROM teachers WHERE user_id = ?',
      [user_id]
    );

    if (existingTeacher.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Teacher already exists for this user'
      });
    }

    // Create teacher
    const [result] = await pool.execute(`
      INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years)
      VALUES (?, ?, ?, ?, ?)
    `, [user_id, employee_id, subject, qualification, experience_years]);

    // Get created teacher
    const [newTeachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newTeachers[0]
    });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update teacher
// @route   PUT /api/teachers/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('subject').optional().notEmpty().withMessage('Subject cannot be empty'),
  body('qualification').optional().notEmpty().withMessage('Qualification cannot be empty'),
  body('experience_years').optional().isInt({ min: 0 }).withMessage('Experience years must be a positive integer')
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
    const {
      subject,
      qualification,
      experience_years
    } = req.body;

    // Check if teacher exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [id]
    );

    if (existingTeachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (subject) {
      updateFields.push('subject = ?');
      updateValues.push(subject);
    }
    if (qualification) {
      updateFields.push('qualification = ?');
      updateValues.push(qualification);
    }
    if (experience_years !== undefined) {
      updateFields.push('experience_years = ?');
      updateValues.push(experience_years);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE teachers SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated teacher
    const [updatedTeachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedTeachers[0]
    });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if teacher exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [id]
    );

    if (existingTeachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Delete teacher
    await pool.execute('DELETE FROM teachers WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Teacher deleted successfully'
    });
  } catch (error) {
    console.error('Delete teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get grades
// @route   GET /api/grades
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { student_id, class_id, subject_id, assessment_type } = req.query;
    let query = `
      SELECT 
        g.id,
        g.student_id,
        g.subject_id,
        g.class_id,
        g.assessment_type,
        g.assessment_name,
        g.score,
        g.max_score,
        g.percentage,
        g.created_at,
        s.roll_number,
        u.name as student_name,
        sub.name as subject_name,
        sub.code as subject_code,
        c.name as class_name,
        c.grade
      FROM grades g
      LEFT JOIN students s ON g.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN subjects sub ON g.subject_id = sub.id
      LEFT JOIN classes c ON g.class_id = c.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (student_id) {
      query += ' AND g.student_id = ?';
      queryParams.push(student_id);
    }

    if (class_id) {
      query += ' AND g.class_id = ?';
      queryParams.push(class_id);
    }

    if (subject_id) {
      query += ' AND g.subject_id = ?';
      queryParams.push(subject_id);
    }

    if (assessment_type) {
      query += ' AND g.assessment_type = ?';
      queryParams.push(assessment_type);
    }

    query += ' ORDER BY g.created_at DESC';

    const [grades] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: grades.length,
      data: grades
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get grades for a specific student
// @route   GET /api/grades/student/:studentId
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { subject_id, class_id } = req.query;

    // Check if user is authorized to access this student's grades
    if (req.user.role === 'student') {
      const [studentCheck] = await pool.execute(
        'SELECT user_id FROM students WHERE id = ?',
        [studentId]
      );
      
      if (studentCheck.length === 0 || studentCheck[0].user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this student\'s grades'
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
          error: 'Not authorized to access this student\'s grades'
        });
      }
    } else if (!['admin', 'teacher'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access grades data'
      });
    }

    let query = `
      SELECT 
        g.id,
        g.student_id,
        g.subject_id,
        g.class_id,
        g.assessment_type,
        g.assessment_name,
        g.score,
        g.max_score,
        g.percentage,
        g.created_at,
        sub.name as subject_name,
        sub.code as subject_code,
        c.name as class_name,
        c.grade
      FROM grades g
      LEFT JOIN subjects sub ON g.subject_id = sub.id
      LEFT JOIN classes c ON g.class_id = c.id
      WHERE g.student_id = ?
    `;
    const queryParams = [studentId];

    if (subject_id) {
      query += ' AND g.subject_id = ?';
      queryParams.push(subject_id);
    }

    if (class_id) {
      query += ' AND g.class_id = ?';
      queryParams.push(class_id);
    }

    query += ' ORDER BY g.created_at DESC';

    const [grades] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: grades.length,
      data: grades
    });
  } catch (error) {
    console.error('Get student grades error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create grade
// @route   POST /api/grades
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('student_id').isInt().withMessage('Student ID is required'),
  body('subject_id').isInt().withMessage('Subject ID is required'),
  body('class_id').isInt().withMessage('Class ID is required'),
  body('assessment_type').isIn(['exam', 'quiz', 'homework', 'project']).withMessage('Valid assessment type is required'),
  body('assessment_name').notEmpty().withMessage('Assessment name is required'),
  body('score').isFloat({ min: 0 }).withMessage('Score must be a positive number'),
  body('max_score').isFloat({ min: 1 }).withMessage('Max score must be a positive number')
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
      student_id,
      subject_id,
      class_id,
      assessment_type,
      assessment_name,
      score,
      max_score
    } = req.body;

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

    // Check if subject exists
    const [subjects] = await pool.execute(
      'SELECT id FROM subjects WHERE id = ?',
      [subject_id]
    );

    if (subjects.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Subject not found'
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

    // Check if grade already exists for this student, subject, class, and assessment
    const [existingGrades] = await pool.execute(
      'SELECT id FROM grades WHERE student_id = ? AND subject_id = ? AND class_id = ? AND assessment_name = ?',
      [student_id, subject_id, class_id, assessment_name]
    );

    if (existingGrades.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Grade already exists for this assessment'
      });
    }

    // Create grade
    const [result] = await pool.execute(`
      INSERT INTO grades (student_id, subject_id, class_id, assessment_type, assessment_name, score, max_score, graded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [student_id, subject_id, class_id, assessment_type, assessment_name, score, max_score, req.user.id]);

    // Get created grade
    const [newGrades] = await pool.execute(`
      SELECT 
        g.id,
        g.student_id,
        g.subject_id,
        g.class_id,
        g.assessment_type,
        g.assessment_name,
        g.score,
        g.max_score,
        g.percentage,
        g.created_at,
        s.roll_number,
        u.name as student_name,
        sub.name as subject_name,
        sub.code as subject_code,
        c.name as class_name,
        c.grade
      FROM grades g
      LEFT JOIN students s ON g.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN subjects sub ON g.subject_id = sub.id
      LEFT JOIN classes c ON g.class_id = c.id
      WHERE g.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newGrades[0]
    });
  } catch (error) {
    console.error('Create grade error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update grade
// @route   PUT /api/grades/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('score').isFloat({ min: 0 }).withMessage('Score must be a positive number'),
  body('max_score').isFloat({ min: 1 }).withMessage('Max score must be a positive number')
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
    const { score, max_score } = req.body;

    // Check if grade exists
    const [existingGrades] = await pool.execute(
      'SELECT id FROM grades WHERE id = ?',
      [id]
    );

    if (existingGrades.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Grade not found'
      });
    }

    // Update grade
    await pool.execute(
      'UPDATE grades SET score = ?, max_score = ? WHERE id = ?',
      [score, max_score, id]
    );

    // Get updated grade
    const [updatedGrades] = await pool.execute(`
      SELECT 
        g.id,
        g.student_id,
        g.subject_id,
        g.class_id,
        g.assessment_type,
        g.assessment_name,
        g.score,
        g.max_score,
        g.percentage,
        g.created_at,
        s.roll_number,
        u.name as student_name,
        sub.name as subject_name,
        sub.code as subject_code,
        c.name as class_name,
        c.grade
      FROM grades g
      LEFT JOIN students s ON g.student_id = s.id
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN subjects sub ON g.subject_id = sub.id
      LEFT JOIN classes c ON g.class_id = c.id
      WHERE g.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedGrades[0]
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete grade
// @route   DELETE /api/grades/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if grade exists
    const [existingGrades] = await pool.execute(
      'SELECT id FROM grades WHERE id = ?',
      [id]
    );

    if (existingGrades.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Grade not found'
      });
    }

    // Delete grade
    await pool.execute('DELETE FROM grades WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Grade deleted successfully'
    });
  } catch (error) {
    console.error('Delete grade error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




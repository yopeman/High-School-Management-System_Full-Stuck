const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const [classes] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      ORDER BY c.grade, c.name
    `);

    res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [classes] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [id]);

    if (classes.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Get students in this class
    const [students] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        u.name,
        u.email
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.class = ? AND s.grade = ?
    `, [classes[0].name, classes[0].grade]);

    const classData = {
      ...classes[0],
      students
    };

    res.json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create class
// @route   POST /api/classes
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('Class name is required'),
  body('grade').notEmpty().withMessage('Grade is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, grade, capacity, teacher_id } = req.body;

    // Check if class already exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE name = ? AND grade = ?',
      [name, grade]
    );

    if (existingClasses.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Class already exists for this grade'
      });
    }

    // Check if teacher exists (if provided)
    if (teacher_id) {
      const [existingTeachers] = await pool.execute(
        'SELECT id FROM teachers WHERE id = ?',
        [teacher_id]
      );

      if (existingTeachers.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }
    }

    // Create class
    const [result] = await pool.execute(`
      INSERT INTO classes (name, grade, teacher_id, capacity)
      VALUES (?, ?, ?, ?)
    `, [name, grade, teacher_id || null, capacity]);

    // Get created class
    const [newClasses] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newClasses[0]
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), [
  body('name').optional().notEmpty().withMessage('Class name cannot be empty'),
  body('grade').optional().notEmpty().withMessage('Grade cannot be empty'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer')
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
    const { name, grade, capacity, teacher_id } = req.body;

    // Check if class exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE id = ?',
      [id]
    );

    if (existingClasses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Check if new name/grade combination already exists (if updating)
    if (name || grade) {
      const currentClass = await pool.execute(
        'SELECT name, grade FROM classes WHERE id = ?',
        [id]
      );
      
      const newName = name || currentClass[0][0].name;
      const newGrade = grade || currentClass[0][0].grade;

      const [duplicateClasses] = await pool.execute(
        'SELECT id FROM classes WHERE name = ? AND grade = ? AND id != ?',
        [newName, newGrade, id]
      );

      if (duplicateClasses.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Class already exists for this grade'
        });
      }
    }

    // Check if teacher exists (if provided)
    if (teacher_id) {
      const [existingTeachers] = await pool.execute(
        'SELECT id FROM teachers WHERE id = ?',
        [teacher_id]
      );

      if (existingTeachers.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (grade) {
      updateFields.push('grade = ?');
      updateValues.push(grade);
    }
    if (capacity) {
      updateFields.push('capacity = ?');
      updateValues.push(capacity);
    }
    if (teacher_id !== undefined) {
      updateFields.push('teacher_id = ?');
      updateValues.push(teacher_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE classes SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated class
    const [updatedClasses] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedClasses[0]
    });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if class exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE id = ?',
      [id]
    );

    if (existingClasses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Check if there are students in this class
    const [students] = await pool.execute(`
      SELECT COUNT(*) as count FROM students s
      JOIN classes c ON s.class = c.name AND s.grade = c.grade
      WHERE c.id = ?
    `, [id]);

    if (students[0].count > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete class with enrolled students'
      });
    }

    // Delete class
    await pool.execute('DELETE FROM classes WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




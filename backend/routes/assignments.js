const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get assignments
// @route   GET /api/assignments
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { class_id, subject_id, created_by } = req.query;
    let query = `
      SELECT 
        a.id,
        a.title,
        a.description,
        a.class_id,
        a.subject_id,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as created_by_name
      FROM assignments a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (class_id) {
      query += ' AND a.class_id = ?';
      queryParams.push(class_id);
    }

    if (subject_id) {
      query += ' AND a.subject_id = ?';
      queryParams.push(subject_id);
    }

    if (created_by) {
      query += ' AND a.created_by = ?';
      queryParams.push(created_by);
    }

    query += ' ORDER BY a.created_at DESC';

    const [assignments] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single assignment
// @route   GET /api/assignments/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [assignments] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.class_id,
        a.subject_id,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as created_by_name
      FROM assignments a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [id]);

    if (assignments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    // Get submissions for this assignment
    const [submissions] = await pool.execute(`
      SELECT 
        s.id,
        s.student_id,
        s.file_path,
        s.notes,
        s.submitted_at,
        s.graded_at,
        s.score,
        s.feedback,
        u.name as student_name,
        st.roll_number
      FROM submissions s
      LEFT JOIN students st ON s.student_id = st.id
      LEFT JOIN users u ON st.user_id = u.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `, [id]);

    const assignmentData = {
      ...assignments[0],
      submissions
    };

    res.json({
      success: true,
      data: assignmentData
    });
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create assignment
// @route   POST /api/assignments
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('class_id').isInt().withMessage('Class ID is required'),
  body('subject_id').isInt().withMessage('Subject ID is required'),
  body('due_date').isISO8601().withMessage('Valid due date is required'),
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
      title,
      description,
      class_id,
      subject_id,
      due_date,
      max_score
    } = req.body;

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

    // Create assignment
    const [result] = await pool.execute(`
      INSERT INTO assignments (title, description, class_id, subject_id, due_date, max_score, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [title, description, class_id, subject_id, due_date, max_score, req.user.id]);

    // Get created assignment
    const [newAssignments] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.class_id,
        a.subject_id,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as created_by_name
      FROM assignments a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newAssignments[0]
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('due_date').optional().isISO8601().withMessage('Valid due date is required'),
  body('max_score').optional().isFloat({ min: 1 }).withMessage('Max score must be a positive number')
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
    const { title, description, due_date, max_score } = req.body;

    // Check if assignment exists
    const [existingAssignments] = await pool.execute(
      'SELECT id FROM assignments WHERE id = ?',
      [id]
    );

    if (existingAssignments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (title) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (description) {
      updateFields.push('description = ?');
      updateValues.push(description);
    }
    if (due_date) {
      updateFields.push('due_date = ?');
      updateValues.push(due_date);
    }
    if (max_score) {
      updateFields.push('max_score = ?');
      updateValues.push(max_score);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE assignments SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated assignment
    const [updatedAssignments] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.class_id,
        a.subject_id,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as created_by_name
      FROM assignments a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedAssignments[0]
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private (Admin, Teacher)
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if assignment exists
    const [existingAssignments] = await pool.execute(
      'SELECT id FROM assignments WHERE id = ?',
      [id]
    );

    if (existingAssignments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    // Check if there are submissions for this assignment
    const [submissions] = await pool.execute(
      'SELECT COUNT(*) as count FROM submissions WHERE assignment_id = ?',
      [id]
    );

    if (submissions[0].count > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete assignment with submissions'
      });
    }

    // Delete assignment
    await pool.execute('DELETE FROM assignments WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/assignments/teacher/{teacherId}:
 *   get:
 *     summary: Get assignments for a teacher's classes
 *     description: Retrieves all assignments created by a specific teacher for their classes
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID to get assignments for
 *         example: 8
 *     responses:
 *       200:
 *         description: Successfully retrieved teacher assignments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: "Algebra Homework Chapter 5"
 *                       description:
 *                         type: string
 *                         example: "Complete exercises 1-20 from Chapter 5"
 *                       class_id:
 *                         type: integer
 *                         example: 1
 *                       class_name:
 *                         type: string
 *                         example: "Grade 10A"
 *                       due_date:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-12-20T23:59:00Z"
 *                       max_score:
 *                         type: number
 *                         example: 100
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-12-15T10:30:00Z"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get assignments for a teacher's classes
// @route   GET /api/assignments/teacher/:teacherId
// @access  Private (Teacher)
router.get('/teacher/:teacherId', protect, async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    // Verify teacher exists
    const [teacherCheck] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [teacherId]
    );

    if (teacherCheck.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Get assignments for classes taught by this teacher
    const [assignments] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.class_id,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name
      FROM assignments a
      INNER JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      WHERE c.teacher_id = ?
      ORDER BY a.created_at DESC
    `, [teacherId]);

    res.json({
      success: true,
      data: assignments
    });

  } catch (error) {
    console.error('Get teacher assignments error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      sqlMessage: error.sqlMessage
    });
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /api/assignments/{id}/download:
 *   get:
 *     summary: Download assignment details as CSV
 *     description: Downloads assignment details and student submissions as a CSV file
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Assignment ID to download
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Assignment not found
 *       500:
 *         description: Server error
 */
// @desc    Download assignment details
// @route   GET /api/assignments/:id/download
// @access  Private (Admin, Teacher)
router.get('/:id/download', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;

    // Get assignment details
    const [assignments] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.description,
        a.due_date,
        a.max_score,
        a.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        u.name as created_by_name
      FROM assignments a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [id]);

    if (assignments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    const assignment = assignments[0];

    // Create CSV content
    const csvContent = [
      ['Assignment Details'],
      [''],
      ['Title', assignment.title],
      ['Description', assignment.description],
      ['Class', `${assignment.grade}${assignment.class_name}`],
      ['Subject', assignment.subject_name],
      ['Due Date', new Date(assignment.due_date).toLocaleDateString()],
      ['Max Score', assignment.max_score],
      ['Created By', assignment.created_by_name],
      ['Created At', new Date(assignment.created_at).toLocaleString()],
      [''],
      ['Student Submissions'],
      ['Student Name', 'Roll Number', 'Submitted At', 'Score', 'Feedback']
    ];

    // Get submissions for this assignment
    const [submissions] = await pool.execute(`
      SELECT 
        u.name as student_name,
        st.roll_number,
        s.submitted_at,
        s.score,
        s.feedback
      FROM submissions s
      LEFT JOIN students st ON s.student_id = st.id
      LEFT JOIN users u ON st.user_id = u.id
      WHERE s.assignment_id = ?
      ORDER BY s.submitted_at DESC
    `, [id]);

    // Add submissions to CSV
    submissions.forEach(sub => {
      csvContent.push([
        sub.student_name || 'N/A',
        sub.roll_number || 'N/A',
        sub.submitted_at ? new Date(sub.submitted_at).toLocaleString() : 'Not submitted',
        sub.score || 'Not graded',
        sub.feedback || 'No feedback'
      ]);
    });

    // Convert to CSV string
    const csvString = csvContent.map(row => 
      row.map(cell => `"${cell || ''}"`).join(',')
    ).join('\n');

    // Set headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="assignment-${id}-${assignment.title.replace(/[^a-zA-Z0-9]/g, '-')}.csv"`);
    
    res.send(csvString);

  } catch (error) {
    console.error('Download assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




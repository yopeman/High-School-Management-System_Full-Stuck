const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get resources
// @route   GET /api/resources
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { class_id, subject_id, uploaded_by } = req.query;
    let query = `
      SELECT 
        r.id,
        r.title,
        r.description,
        r.file_path,
        r.file_type,
        r.file_size,
        r.class_id,
        r.subject_id,
        r.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as uploaded_by_name
      FROM resources r
      LEFT JOIN classes c ON r.class_id = c.id
      LEFT JOIN subjects sub ON r.subject_id = sub.id
      LEFT JOIN users u ON r.uploaded_by = u.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (class_id) {
      query += ' AND r.class_id = ?';
      queryParams.push(class_id);
    }

    if (subject_id) {
      query += ' AND r.subject_id = ?';
      queryParams.push(subject_id);
    }

    if (uploaded_by) {
      query += ' AND r.uploaded_by = ?';
      queryParams.push(uploaded_by);
    }

    query += ' ORDER BY r.created_at DESC';

    const [resources] = await pool.execute(query, queryParams);

    res.json({
      success: true,
      count: resources.length,
      data: resources
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [resources] = await pool.execute(`
      SELECT 
        r.id,
        r.title,
        r.description,
        r.file_path,
        r.file_type,
        r.file_size,
        r.class_id,
        r.subject_id,
        r.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as uploaded_by_name
      FROM resources r
      LEFT JOIN classes c ON r.class_id = c.id
      LEFT JOIN subjects sub ON r.subject_id = sub.id
      LEFT JOIN users u ON r.uploaded_by = u.id
      WHERE r.id = ?
    `, [id]);

    if (resources.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }

    res.json({
      success: true,
      data: resources[0]
    });
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Download resource file
// @route   GET /api/resources/:id/download
// @access  Private
router.get('/:id/download', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [resources] = await pool.execute(`
      SELECT * FROM resources WHERE id = ?
    `, [id]);

    if (resources.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }

    const resource = resources[0];
    const filePath = path.join(__dirname, '..', resource.file_path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'File not found'
      });
    }

    // Set appropriate headers for file download
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${resource.title}${path.extname(resource.file_path)}"`);
    res.setHeader('Content-Length', resource.file_size || 0);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download resource error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create resource
// @route   POST /api/resources
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('file_path').notEmpty().withMessage('File path is required'),
  body('file_type').notEmpty().withMessage('File type is required'),
  body('file_size').isInt({ min: 1 }).withMessage('File size must be a positive number')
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
      file_path,
      file_type,
      file_size,
      class_id,
      subject_id
    } = req.body;

    // Check if class exists (if provided)
    if (class_id) {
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
    }

    // Check if subject exists (if provided)
    if (subject_id) {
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
    }

    // Create resource
    const [result] = await pool.execute(`
      INSERT INTO resources (title, description, file_path, file_type, file_size, class_id, subject_id, uploaded_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [title, description, file_path, file_type, file_size, class_id || null, subject_id || null, req.user.id]);

    // Get created resource
    const [newResources] = await pool.execute(`
      SELECT 
        r.id,
        r.title,
        r.description,
        r.file_path,
        r.file_type,
        r.file_size,
        r.class_id,
        r.subject_id,
        r.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as uploaded_by_name
      FROM resources r
      LEFT JOIN classes c ON r.class_id = c.id
      LEFT JOIN subjects sub ON r.subject_id = sub.id
      LEFT JOIN users u ON r.uploaded_by = u.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newResources[0]
    });
  } catch (error) {
    console.error('Create resource error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty')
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
    const { title, description, class_id, subject_id } = req.body;

    // Check if resource exists
    const [existingResources] = await pool.execute(
      'SELECT id FROM resources WHERE id = ?',
      [id]
    );

    if (existingResources.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }

    // Check if class exists (if provided)
    if (class_id) {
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
    }

    // Check if subject exists (if provided)
    if (subject_id) {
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
    if (class_id !== undefined) {
      updateFields.push('class_id = ?');
      updateValues.push(class_id);
    }
    if (subject_id !== undefined) {
      updateFields.push('subject_id = ?');
      updateValues.push(subject_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE resources SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated resource
    const [updatedResources] = await pool.execute(`
      SELECT 
        r.id,
        r.title,
        r.description,
        r.file_path,
        r.file_type,
        r.file_size,
        r.class_id,
        r.subject_id,
        r.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name,
        sub.code as subject_code,
        u.name as uploaded_by_name
      FROM resources r
      LEFT JOIN classes c ON r.class_id = c.id
      LEFT JOIN subjects sub ON r.subject_id = sub.id
      LEFT JOIN users u ON r.uploaded_by = u.id
      WHERE r.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedResources[0]
    });
  } catch (error) {
    console.error('Update resource error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private (Admin, Teacher)
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if resource exists
    const [existingResources] = await pool.execute(
      'SELECT id FROM resources WHERE id = ?',
      [id]
    );

    if (existingResources.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Resource not found'
      });
    }

    // Delete resource
    await pool.execute('DELETE FROM resources WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Resource deleted successfully'
    });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get resources for a teacher's classes
// @route   GET /api/resources/teacher/:teacherId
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

    // Get resources for classes taught by this teacher
    const [resources] = await pool.execute(`
      SELECT 
        r.id,
        r.title,
        r.description,
        r.file_path,
        r.file_type,
        r.file_size,
        r.class_id,
        r.subject_id,
        r.created_at,
        c.name as class_name,
        c.grade,
        sub.name as subject_name
      FROM resources r
      INNER JOIN classes c ON r.class_id = c.id
      LEFT JOIN subjects sub ON r.subject_id = sub.id
      WHERE c.teacher_id = ?
      ORDER BY r.created_at DESC
    `, [teacherId]);

    res.json({
      success: true,
      data: resources
    });

  } catch (error) {
    console.error('Get teacher resources error:', error);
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

module.exports = router;




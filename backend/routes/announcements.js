const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get announcements
// @route   GET /api/announcements
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    console.log('🔍 GET /api/announcements called');
    console.log('👤 User from token:', req.user);
    console.log('📝 Query parameters:', req.query);
    
    const { type, target_audience, class_id, created_by } = req.query;
    let query = `
      SELECT 
        a.id,
        a.title,
        a.content,
        a.type,
        a.target_audience,
        a.class_id,
        a.created_by,
        a.created_at,
        c.name as class_name,
        c.grade,
        u.name as created_by_name
      FROM announcements a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (type) {
      query += ' AND a.type = ?';
      queryParams.push(type);
    }

    if (target_audience) {
      query += ' AND a.target_audience = ?';
      queryParams.push(target_audience);
    }

    if (class_id) {
      query += ' AND a.class_id = ?';
      queryParams.push(class_id);
    }

    if (created_by) {
      query += ' AND a.created_by = ?';
      queryParams.push(created_by);
      console.log('🔍 Filtering by created_by:', created_by);
    }

    // Only apply role-based filtering if no specific created_by is requested
    if (!created_by) {
      if (req.user.role === 'student') {
        query += ' AND (a.target_audience IN ("all", "students") OR a.class_id IN (SELECT id FROM classes WHERE name = (SELECT class FROM students WHERE user_id = ?)))';
        queryParams.push(req.user.id);
      } else if (req.user.role === 'parent') {
        query += ' AND (a.target_audience IN ("all", "parents") OR a.class_id IN (SELECT id FROM classes WHERE name = (SELECT class FROM students WHERE parent_id = ?)))';
        queryParams.push(req.user.id);
      } else if (req.user.role === 'teacher') {
        query += ' AND (a.target_audience IN ("all", "teachers") OR a.class_id IN (SELECT id FROM classes WHERE teacher_id = (SELECT id FROM teachers WHERE user_id = ?)))';
        queryParams.push(req.user.id);
      }
    }

    query += ' ORDER BY a.created_at DESC';
    
    console.log('🔍 Final SQL query:', query);
    console.log('🔍 Query parameters:', queryParams);

    const [announcements] = await pool.execute(query, queryParams);
    console.log('📊 Found announcements:', announcements.length);

    res.json({
      success: true,
      count: announcements.length,
      data: announcements
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single announcement
// @route   GET /api/announcements/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [announcements] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.content,
        a.type,
        a.target_audience,
        a.class_id,
        a.created_by,
        a.created_at,
        c.name as class_name,
        c.grade,
        u.name as created_by_name
      FROM announcements a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [id]);

    if (announcements.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Check if user is authorized to view this announcement
    const announcement = announcements[0];
    if (req.user.role === 'student') {
      if (!['all', 'students'].includes(announcement.target_audience) && 
          !(announcement.class_id && await isStudentInClass(req.user.id, announcement.class_id))) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to view this announcement'
        });
      }
    } else if (req.user.role === 'parent') {
      if (!['all', 'parents'].includes(announcement.target_audience) && 
          !(announcement.class_id && await isParentOfStudentInClass(req.user.id, announcement.class_id))) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to view this announcement'
        });
      }
    } else if (req.user.role === 'teacher') {
      if (!['all', 'teachers'].includes(announcement.target_audience) && 
          !(announcement.class_id && await isTeacherOfClass(req.user.id, announcement.class_id))) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to view this announcement'
        });
      }
    }

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
  body('type').isIn(['general', 'class', 'exam', 'event']).withMessage('Valid type is required'),
  body('target_audience').isIn(['all', 'students', 'parents', 'teachers', 'admins']).withMessage('Valid target audience is required')
], async (req, res) => {
  try {
    console.log('📝 POST /api/announcements called');
    console.log('👤 User from token:', req.user);
    console.log('📝 Request body:', req.body);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const {
      title,
      content,
      type,
      target_audience,
      class_id
    } = req.body;

    console.log('🔍 Creating announcement with data:', {
      title,
      content,
      type,
      target_audience,
      class_id,
      created_by: req.user.id
    });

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

    // Create announcement
    const [result] = await pool.execute(`
      INSERT INTO announcements (title, content, type, target_audience, class_id, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [title, content, type, target_audience, class_id || null, req.user.id]);

    console.log('✅ Announcement created with ID:', result.insertId);

    // Get created announcement
    const [newAnnouncements] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.content,
        a.type,
        a.target_audience,
        a.class_id,
        a.created_by,
        a.created_at,
        c.name as class_name,
        c.grade,
        u.name as created_by_name
      FROM announcements a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [result.insertId]);

    console.log('📋 Created announcement data:', newAnnouncements[0]);

    res.status(201).json({
      success: true,
      data: newAnnouncements[0]
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('content').optional().notEmpty().withMessage('Content cannot be empty'),
  body('type').optional().isIn(['general', 'class', 'exam', 'event']).withMessage('Valid type is required'),
  body('target_audience').optional().isIn(['all', 'students', 'parents', 'teachers', 'admins']).withMessage('Valid target audience is required')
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
    const { title, content, type, target_audience, class_id } = req.body;

    // Check if announcement exists
    const [existingAnnouncements] = await pool.execute(
      'SELECT id FROM announcements WHERE id = ?',
      [id]
    );

    if (existingAnnouncements.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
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

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (title) {
      updateFields.push('title = ?');
      updateValues.push(title);
    }
    if (content) {
      updateFields.push('content = ?');
      updateValues.push(content);
    }
    if (type) {
      updateFields.push('type = ?');
      updateValues.push(type);
    }
    if (target_audience) {
      updateFields.push('target_audience = ?');
      updateValues.push(target_audience);
    }
    if (class_id !== undefined) {
      updateFields.push('class_id = ?');
      updateValues.push(class_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE announcements SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated announcement
    const [updatedAnnouncements] = await pool.execute(`
      SELECT 
        a.id,
        a.title,
        a.content,
        a.type,
        a.target_audience,
        a.class_id,
        a.created_by,
        a.created_at,
        c.name as class_name,
        c.grade,
        u.name as created_by_name
      FROM announcements a
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedAnnouncements[0]
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Admin, Teacher)
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if announcement exists
    const [existingAnnouncements] = await pool.execute(
      'SELECT id FROM announcements WHERE id = ?',
      [id]
    );

    if (existingAnnouncements.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Announcement not found'
      });
    }

    // Delete announcement
    await pool.execute('DELETE FROM announcements WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// Helper functions for authorization checks
async function isStudentInClass(userId, classId) {
  const [result] = await pool.execute(`
    SELECT COUNT(*) as count FROM students s
    JOIN classes c ON s.class = c.name AND s.grade = c.grade
    WHERE s.user_id = ? AND c.id = ?
  `, [userId, classId]);
  return result[0].count > 0;
}

async function isParentOfStudentInClass(userId, classId) {
  const [result] = await pool.execute(`
    SELECT COUNT(*) as count FROM students s
    JOIN classes c ON s.class = c.name AND s.grade = c.grade
    WHERE s.parent_id = ? AND c.id = ?
  `, [userId, classId]);
  return result[0].count > 0;
}

async function isTeacherOfClass(userId, classId) {
  const [result] = await pool.execute(`
    SELECT COUNT(*) as count FROM teachers t
    JOIN classes c ON t.id = c.teacher_id
    WHERE t.user_id = ? AND c.id = ?
  `, [userId, classId]);
  return result[0].count > 0;
}

module.exports = router;




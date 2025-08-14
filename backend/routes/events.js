const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all events
// @route   GET /api/events
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { type, priority, date, page = 1, limit = 50 } = req.query;
    let query = `
      SELECT 
        id,
        title,
        type,
        date,
        time,
        location,
        attendees,
        description,
        priority,
        created_by,
        created_at,
        updated_at
      FROM events
      WHERE 1=1
    `;
    const queryParams = [];

    if (type) {
      query += ' AND type = ?';
      queryParams.push(type);
    }

    if (priority) {
      query += ' AND priority = ?';
      queryParams.push(priority);
    }

    if (date) {
      query += ' AND DATE(date) = ?';
      queryParams.push(date);
    }

    query += ' ORDER BY date ASC, time ASC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);

    const [events] = await pool.execute(query, queryParams);

    // Get total count for pagination
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM events',
      []
    );

    res.json({
      success: true,
      count: events.length,
      total: countResult[0].total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: events
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [events] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: events[0]
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create event
// @route   POST /api/events
// @access  Private (Admin, Teacher)
router.post('/', protect, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('type').notEmpty().withMessage('Type is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('priority').isIn(['low', 'medium', 'high']).withMessage('Valid priority is required')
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
      type,
      date,
      time,
      location,
      attendees,
      priority,
      description
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO events (title, type, date, time, location, attendees, priority, description, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [title, type, date, time, location, attendees || '', priority, description || '', req.user.id]);

    // Get created event
    const [newEvents] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      data: newEvents[0]
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('type').notEmpty().withMessage('Type is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('priority').isIn(['low', 'medium', 'high']).withMessage('Valid priority is required')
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
      title,
      type,
      date,
      time,
      location,
      attendees,
      priority,
      description
    } = req.body;

    // Check if event exists
    const [existingEvents] = await pool.execute(
      'SELECT id FROM events WHERE id = ?',
      [id]
    );

    if (existingEvents.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Update event
    await pool.execute(`
      UPDATE events 
      SET title = ?, type = ?, date = ?, time = ?, location = ?, attendees = ?, priority = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [title, type, date, time, location, attendees || '', priority, description || '', id]);

    // Get updated event
    const [updatedEvents] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      data: updatedEvents[0]
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin, Teacher)
router.delete('/:id', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const [existingEvents] = await pool.execute(
      'SELECT id FROM events WHERE id = ?',
      [id]
    );

    if (existingEvents.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }

    // Delete event
    await pool.execute('DELETE FROM events WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get upcoming events
// @route   GET /api/events/upcoming
// @access  Private
router.get('/upcoming', protect, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const [events] = await pool.execute(`
      SELECT 
        id,
        title,
        type,
        date,
        time,
        location,
        attendees,
        description,
        priority,
        created_at
      FROM events
      WHERE date >= CURDATE()
      ORDER BY date ASC, time ASC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;


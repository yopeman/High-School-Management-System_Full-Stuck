const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all holidays
// @route   GET /api/holidays
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { type, year, page = 1, limit = 50 } = req.query;
    let query = `
      SELECT 
        id,
        name,
        date,
        type,
        description,
        created_by,
        created_at,
        updated_at
      FROM holidays
      WHERE 1=1
    `;
    const queryParams = [];

    if (type) {
      query += ' AND type = ?';
      queryParams.push(type);
    }

    if (year) {
      query += ' AND YEAR(date) = ?';
      queryParams.push(year);
    }

    query += ' ORDER BY date ASC';
    
    // Add pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);

    const [holidays] = await pool.execute(query, queryParams);

    // Get total count for pagination
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM holidays',
      []
    );

    res.json({
      success: true,
      count: holidays.length,
      total: countResult[0].total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: holidays
    });
  } catch (error) {
    console.error('Get holidays error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get single holiday
// @route   GET /api/holidays/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [holidays] = await pool.execute(
      'SELECT * FROM holidays WHERE id = ?',
      [id]
    );

    if (holidays.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Holiday not found'
      });
    }

    res.json({
      success: true,
      data: holidays[0]
    });
  } catch (error) {
    console.error('Get holiday error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create holiday
// @route   POST /api/holidays
// @access  Private (Admin)
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('type').notEmpty().withMessage('Type is required')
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
      name,
      date,
      type,
      description
    } = req.body;

    const [result] = await pool.execute(`
      INSERT INTO holidays (name, date, type, description, created_by)
      VALUES (?, ?, ?, ?, ?)
    `, [name, date, type, description || '', req.user.id]);

    // Get created holiday
    const [newHolidays] = await pool.execute(
      'SELECT * FROM holidays WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      data: newHolidays[0]
    });
  } catch (error) {
    console.error('Create holiday error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update holiday
// @route   PUT /api/holidays/:id
// @access  Private (Admin)
router.put('/:id', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('type').notEmpty().withMessage('Type is required')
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
      name,
      date,
      type,
      description
    } = req.body;

    // Check if holiday exists
    const [existingHolidays] = await pool.execute(
      'SELECT id FROM holidays WHERE id = ?',
      [id]
    );

    if (existingHolidays.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Holiday not found'
      });
    }

    // Update holiday
    await pool.execute(`
      UPDATE holidays 
      SET name = ?, date = ?, type = ?, description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, date, type, description || '', id]);

    // Get updated holiday
    const [updatedHolidays] = await pool.execute(
      'SELECT * FROM holidays WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      data: updatedHolidays[0]
    });
  } catch (error) {
    console.error('Update holiday error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete holiday
// @route   DELETE /api/holidays/:id
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if holiday exists
    const [existingHolidays] = await pool.execute(
      'SELECT id FROM holidays WHERE id = ?',
      [id]
    );

    if (existingHolidays.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Holiday not found'
      });
    }

    // Delete holiday
    await pool.execute('DELETE FROM holidays WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Holiday deleted successfully'
    });
  } catch (error) {
    console.error('Delete holiday error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get upcoming holidays
// @route   GET /api/holidays/upcoming
// @access  Private
router.get('/upcoming', protect, async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const [holidays] = await pool.execute(`
      SELECT 
        id,
        name,
        date,
        type,
        description,
        created_at
      FROM holidays
      WHERE date >= CURDATE()
      ORDER BY date ASC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json({
      success: true,
      count: holidays.length,
      data: holidays
    });
  } catch (error) {
    console.error('Get upcoming holidays error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;


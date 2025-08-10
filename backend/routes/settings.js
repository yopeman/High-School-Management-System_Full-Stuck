const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const { protect: authProtect, authorize: authAuthorize } = require('../middleware/auth');

// @desc    Get registration settings
// @route   GET /api/settings/registration
// @access  Public (landing page needs to read this)
router.get('/registration', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT is_open, start_date, end_date, updated_at FROM registration_settings WHERE id = 1');
    const row = rows[0] || { is_open: 0, start_date: null, end_date: null };
    res.json({
      success: true,
      data: {
        isOpen: !!row.is_open,
        startDate: row.start_date,
        endDate: row.end_date,
        updatedAt: row.updated_at
      }
    });
  } catch (error) {
    console.error('Get registration settings error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @desc    Update registration settings
// @route   PUT /api/settings/registration
// @access  Private (admin only)
router.put(
  '/registration',
  authProtect,
  authAuthorize('admin'),
  [
    body('isOpen').isBoolean().withMessage('isOpen must be boolean'),
    body('startDate').optional({ nullable: true }).isISO8601().withMessage('startDate must be a valid date'),
    body('endDate').optional({ nullable: true }).isISO8601().withMessage('endDate must be a valid date'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { isOpen, startDate, endDate } = req.body;

      await pool.execute(
        'UPDATE registration_settings SET is_open = ?, start_date = ?, end_date = ? WHERE id = 1',
        [isOpen ? 1 : 0, startDate || null, endDate || null]
      );

      res.json({
        success: true,
        data: {
          isOpen,
          startDate: startDate || null,
          endDate: endDate || null,
        }
      });
    } catch (error) {
      console.error('Update registration settings error:', error);
      res.status(500).json({ success: false, error: 'Server error' });
    }
  }
);

module.exports = router;




const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const { protect: authProtect, authorize: authAuthorize } = require('../middleware/auth');

/**
 * @swagger
 * /api/settings/registration:
 *   get:
 *     summary: Get registration settings
 *     description: Retrieves the current registration settings including whether registration is open and date ranges
 *     tags: [Settings]
 *     responses:
 *       200:
 *         description: Successfully retrieved registration settings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     isOpen:
 *                       type: boolean
 *                       description: Whether registration is currently open
 *                       example: true
 *                     startDate:
 *                       type: string
 *                       format: date
 *                       nullable: true
 *                       description: Registration start date
 *                       example: "2024-01-01"
 *                     endDate:
 *                       type: string
 *                       format: date
 *                       nullable: true
 *                       description: Registration end date
 *                       example: "2024-12-31"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                       description: Last update timestamp
 *                       example: "2024-01-15T10:30:00Z"
 *       500:
 *         description: Internal server error
 */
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

/**
 * @swagger
 * /api/settings/registration:
 *   put:
 *     summary: Update registration settings
 *     description: Updates the registration settings including open/close status and date ranges (admin only)
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isOpen
 *             properties:
 *               isOpen:
 *                 type: boolean
 *                 description: Whether registration should be open or closed
 *                 example: true
 *               startDate:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 description: Registration start date
 *                 example: "2024-01-01"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 description: Registration end date
 *                 example: "2024-12-31"
 *     responses:
 *       200:
 *         description: Registration settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     isOpen:
 *                       type: boolean
 *                       example: true
 *                     startDate:
 *                       type: string
 *                       format: date
 *                       nullable: true
 *                       example: "2024-01-01"
 *                     endDate:
 *                       type: string
 *                       format: date
 *                       nullable: true
 *                       example: "2024-12-31"
 *       400:
 *         description: Bad request - validation errors
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       500:
 *         description: Internal server error
 */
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




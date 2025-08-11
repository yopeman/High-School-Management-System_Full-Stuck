const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/subjects:
 *   get:
 *     summary: Get all subjects
 *     description: Retrieves a list of all subjects in the system
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved subjects list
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
 *                       name:
 *                         type: string
 *                         example: "Mathematics"
 *                       code:
 *                         type: string
 *                         example: "MATH101"
 *                       description:
 *                         type: string
 *                         nullable: true
 *                         example: "Basic mathematics course"
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
// @desc    Get subjects
// @route   GET /api/subjects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, code, description, created_at FROM subjects ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (e) {
    console.error('Get subjects error:', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @swagger
 * /api/subjects:
 *   post:
 *     summary: Create a new subject
 *     description: Creates a new subject in the system (admin only)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *                 description: Subject name
 *                 example: "Physics"
 *               code:
 *                 type: string
 *                 description: Unique subject code
 *                 example: "PHY101"
 *               description:
 *                 type: string
 *                 description: Subject description
 *                 example: "Introduction to Physics"
 *     responses:
 *       201:
 *         description: Subject created successfully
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
 *                     id:
 *                       type: integer
 *                       example: 2
 *                     name:
 *                       type: string
 *                       example: "Physics"
 *                     code:
 *                       type: string
 *                       example: "PHY101"
 *                     description:
 *                       type: string
 *                       nullable: true
 *                       example: "Introduction to Physics"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - validation errors or subject code already exists
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       500:
 *         description: Internal server error
 */
// @desc    Create subject
// @route   POST /api/subjects
// @access  Private (admin)
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty(),
  body('code').notEmpty(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { name, code, description } = req.body;
    const [exists] = await pool.execute('SELECT id FROM subjects WHERE code = ?', [code]);
    if (exists.length) return res.status(400).json({ success: false, error: 'Subject code already exists' });
    const [result] = await pool.execute('INSERT INTO subjects (name, code, description) VALUES (?, ?, ?)', [name, code, description || null]);
    const [rows] = await pool.execute('SELECT id, name, code, description, created_at FROM subjects WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (e) {
    console.error('Create subject error:', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @swagger
 * /api/subjects/{id}:
 *   put:
 *     summary: Update subject information
 *     description: Updates a subject's information (admin only)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Subject ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: Subject name
 *                 example: "Advanced Mathematics"
 *               code:
 *                 type: string
 *                 description: Subject code
 *                 example: "MATH201"
 *               description:
 *                 type: string
 *                 description: Subject description
 *                 example: "Advanced mathematics course"
 *     responses:
 *       200:
 *         description: Subject updated successfully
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
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: "Advanced Mathematics"
 *                     code:
 *                       type: string
 *                       example: "MATH201"
 *                     description:
 *                       type: string
 *                       nullable: true
 *                       example: "Advanced mathematics course"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - validation errors, no fields to update, or code already exists
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Internal server error
 */
// @desc    Update subject
// @route   PUT /api/subjects/:id
// @access  Private (admin)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description } = req.body;
    const [exists] = await pool.execute('SELECT id FROM subjects WHERE id = ?', [id]);
    if (!exists.length) return res.status(404).json({ success: false, error: 'Subject not found' });
    if (code) {
      const [dup] = await pool.execute('SELECT id FROM subjects WHERE code = ? AND id != ?', [code, id]);
      if (dup.length) return res.status(400).json({ success: false, error: 'Subject code already exists' });
    }
    const fields = []; const vals = [];
    if (name) { fields.push('name = ?'); vals.push(name); }
    if (code) { fields.push('code = ?'); vals.push(code); }
    if (description !== undefined) { fields.push('description = ?'); vals.push(description); }
    if (!fields.length) return res.status(400).json({ success: false, error: 'No fields to update' });
    vals.push(id);
    await pool.execute(`UPDATE subjects SET ${fields.join(', ')} WHERE id = ?`, vals);
    const [rows] = await pool.execute('SELECT id, name, code, description, created_at FROM subjects WHERE id = ?', [id]);
    res.json({ success: true, data: rows[0] });
  } catch (e) {
    console.error('Update subject error:', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

/**
 * @swagger
 * /api/subjects/{id}:
 *   delete:
 *     summary: Delete subject
 *     description: Permanently deletes a subject from the system (admin only)
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Subject ID to delete
 *         example: 1
 *     responses:
 *       200:
 *         description: Subject deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Internal server error
 */
// @desc    Delete subject
// @route   DELETE /api/subjects/:id
// @access  Private (admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const [exists] = await pool.execute('SELECT id FROM subjects WHERE id = ?', [id]);
    if (!exists.length) return res.status(404).json({ success: false, error: 'Subject not found' });
    await pool.execute('DELETE FROM subjects WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (e) {
    console.error('Delete subject error:', e);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;




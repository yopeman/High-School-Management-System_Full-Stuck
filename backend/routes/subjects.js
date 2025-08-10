const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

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




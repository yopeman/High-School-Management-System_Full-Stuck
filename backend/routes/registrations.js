const express = require('express');
const { body, query, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// @desc    List registrations with basic filters/pagination
// @route   GET /api/registrations
// @access  Private (admin)
router.get(
  '/',
  protect,
  authorize('admin'),
  [
    query('status').optional().isIn(['submitted','pending_review','approved','rejected']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { status } = req.query;
      const page = parseInt(req.query.page || '1', 10);
      const limit = parseInt(req.query.limit || '10', 10);
      const offset = (page - 1) * limit;

      const where = [];
      const params = [];
      if (status) {
        where.push('status = ?');
        params.push(status);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

      const [rows] = await pool.execute(
        `SELECT id, student_type as studentType, first_name as firstName, last_name as lastName, email, phone, student_id as studentId, current_class as currentClass, next_class as nextClass, status, submitted_at as submittedAt, updated_at as updatedAt
         FROM registrations
         ${whereSql}
         ORDER BY submitted_at DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params
      );
      // Get total count with same filters
      const [countRows] = await pool.execute(
        `SELECT COUNT(*) as total FROM registrations ${whereSql}`,
        params
      );
      const total = countRows[0]?.total ?? 0;

      res.json({ success: true, data: { items: rows, page, limit, total } });
    } catch (error) {
      console.error('List registrations error:', error);
      res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
  }
);

// @desc    Create a registration (public endpoint for form submission)
// @route   POST /api/registrations
// @access  Public
router.post(
  '/',
  [
    body('studentType').isIn(['new','existing']).withMessage('studentType invalid'),
    body('firstName').notEmpty(),
    body('lastName').notEmpty(),
    body('email').isEmail(),
    body('phone').notEmpty(),
    body('studentId').optional({ nullable: true }).isString(),
    body('currentClass').optional({ nullable: true }).isString(),
    body('nextClass').optional({ nullable: true }).isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }
      // Normalize empty strings to null for optional fields to avoid MySQL type issues
      const {
        studentType, firstName, lastName, email, phone,
        studentId: rawStudentId, currentClass: rawCurrentClass, nextClass: rawNextClass,
      } = req.body;
      const studentId = rawStudentId ? String(rawStudentId) : null;
      const currentClass = rawCurrentClass ? String(rawCurrentClass) : null;
      const nextClass = rawNextClass ? String(rawNextClass) : null;

      const sql = `INSERT INTO registrations 
        (student_type, first_name, last_name, email, phone, student_id, current_class, next_class, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'submitted')`;
      const params = [studentType, firstName, lastName, email, phone, studentId, currentClass, nextClass];
      const [result] = await pool.execute(sql, params);

      res.status(201).json({ success: true, data: { id: result.insertId } });
    } catch (error) {
      console.error('Create registration error:', error);
      if (error && error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          error: 'DUPLICATE_SUBMISSION',
          message: 'A submission already exists for this email address under review.'
        });
      }
      res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
  }
);

module.exports = router;
// File uploads for documents
const uploadDir = path.join(__dirname, '../uploads/registration');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// @desc    Upload registration documents (multiple)
// @route   POST /api/registrations/:id/documents
// @access  Private (admin or public via secure link - here admin only)
router.post(
  '/:id/documents',
  protect,
  authorize('admin'),
  upload.array('files', 5),
  async (req, res) => {
    try {
      const registrationId = parseInt(req.params.id, 10);
      if (!registrationId || !req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, error: 'No files uploaded' });
      }
      for (const f of req.files) {
        await pool.execute(
          `INSERT INTO registration_documents (registration_id, doc_type, original_name, mime_type, file_path)
           VALUES (?, ?, ?, ?, ?)`,
          [registrationId, req.body?.docType || null, f.originalname, f.mimetype, path.join('uploads/registration', f.filename)]
        );
      }
      res.json({ success: true });
    } catch (error) {
      console.error('Upload registration documents error:', error);
      res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
  }
);

// @desc    List registration documents
// @route   GET /api/registrations/:id/documents
// @access  Private (admin)
router.get(
  '/:id/documents',
  protect,
  authorize('admin'),
  async (req, res) => {
    try {
      const registrationId = parseInt(req.params.id, 10);
      const [rows] = await pool.execute(
        `SELECT id, registration_id as registrationId, doc_type as docType, original_name as originalName, mime_type as mimeType, file_path as filePath, uploaded_at as uploadedAt
         FROM registration_documents
         WHERE registration_id = ?
         ORDER BY uploaded_at DESC`,
        [registrationId]
      );
      res.json({ success: true, data: rows });
    } catch (error) {
      console.error('List registration documents error:', error);
      res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
  }
);

// @desc    Update registration status
// @route   PATCH /api/registrations/:id/status
// @access  Private (admin)
router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  [body('status').isIn(['submitted','pending_review','approved','rejected'])],
  async (req, res) => {
    try {
      const registrationId = parseInt(req.params.id, 10);
      const { status } = req.body;
      await pool.execute(`UPDATE registrations SET status = ? WHERE id = ?`, [status, registrationId]);
      res.json({ success: true });
    } catch (error) {
      console.error('Update registration status error:', error);
      res.status(500).json({ success: false, error: error.message || 'Server error' });
    }
  }
);




const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/submissions');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, JPG, JPEG, PNG files are allowed.'));
    }
  }
});

// @desc    Submit assignment
// @route   POST /api/assignments/:id/submit
// @access  Private (Student)
router.post('/:id/submit', protect, upload.single('file'), async (req, res) => {
  try {
    // Validate user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can submit assignments'
      });
    }

    const { id } = req.params;
    const { notes } = req.body;
    const studentId = req.user.id;

    // Check if assignment exists
    const [assignments] = await pool.execute(
      'SELECT * FROM assignments WHERE id = ?',
      [id]
    );

    if (assignments.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assignment not found'
      });
    }

    const assignment = assignments[0];

    // Check if student is in the class for this assignment
    const [students] = await pool.execute(
      'SELECT * FROM students WHERE user_id = ? AND class_id = ?',
      [studentId, assignment.class_id]
    );

    if (students.length === 0) {
      return res.status(403).json({
        success: false,
        error: 'You are not enrolled in the class for this assignment'
      });
    }

    // Check if submission already exists
    const [existingSubmissions] = await pool.execute(
      'SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?',
      [id, students[0].id]
    );

    if (existingSubmissions.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'You have already submitted this assignment'
      });
    }

    // Check if assignment is still open (due date not passed)
    const dueDate = new Date(assignment.due_date);
    const now = new Date();
    
    if (dueDate < now) {
      return res.status(400).json({
        success: false,
        error: 'Assignment submission deadline has passed'
      });
    }

    // Save submission
    const filePath = req.file ? `/uploads/submissions/${req.file.filename}` : null;
    
    const [result] = await pool.execute(
      'INSERT INTO submissions (assignment_id, student_id, file_path, notes) VALUES (?, ?, ?, ?)',
      [id, students[0].id, filePath, notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: {
        id: result.insertId,
        assignment_id: id,
        student_id: students[0].id,
        file_path: filePath,
        notes: notes || null,
        submitted_at: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Submit assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get student's submissions
// @route   GET /api/assignments/submissions
// @access  Private (Student)
router.get('/submissions', protect, async (req, res) => {
  try {
    // Validate user is a student
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        error: 'Only students can view their submissions'
      });
    }

    const studentId = req.user.id;

    // Get student record
    const [students] = await pool.execute(
      'SELECT * FROM students WHERE user_id = ?',
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student record not found'
      });
    }

    const student = students[0];

    // Get submissions with assignment details
    const [submissions] = await pool.execute(`
      SELECT 
        s.id,
        s.assignment_id,
        s.file_path,
        s.notes,
        s.submitted_at,
        s.graded_at,
        s.score,
        s.feedback,
        a.title as assignment_title,
        a.max_score,
        a.due_date,
        c.name as class_name,
        sub.name as subject_name
      FROM submissions s
      INNER JOIN assignments a ON s.assignment_id = a.id
      LEFT JOIN classes c ON a.class_id = c.id
      LEFT JOIN subjects sub ON a.subject_id = sub.id
      WHERE s.student_id = ?
      ORDER BY s.submitted_at DESC
    `, [student.id]);

    res.json({
      success: true,
      count: submissions.length,
      data: submissions
    });

  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;

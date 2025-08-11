const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/students:
 *   get:
 *     summary: Get all students
 *     description: Retrieves a list of all students in the system with their profile information and parent details
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved students list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   description: Total number of students
 *                   example: 150
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       roll_number:
 *                         type: string
 *                         example: "2024001"
 *                       grade:
 *                         type: string
 *                         example: "10"
 *                       class:
 *                         type: string
 *                         example: "A"
 *                       date_of_birth:
 *                         type: string
 *                         format: date
 *                         example: "2008-05-15"
 *                       gender:
 *                         type: string
 *                         enum: [male, female, other]
 *                         example: "male"
 *                       emergency_contact:
 *                         type: string
 *                         example: "+1234567890"
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                       name:
 *                         type: string
 *                         example: "John Doe"
 *                       email:
 *                         type: string
 *                         example: "john.doe@student.com"
 *                       phone:
 *                         type: string
 *                         nullable: true
 *                         example: "+1234567890"
 *                       address:
 *                         type: string
 *                         nullable: true
 *                         example: "123 Student St, City, State"
 *                       parent_name:
 *                         type: string
 *                         nullable: true
 *                         example: "Jane Doe"
 *                       parent_email:
 *                         type: string
 *                         nullable: true
 *                         example: "jane.doe@parent.com"
 *                       parent_phone:
 *                         type: string
 *                         nullable: true
 *                         example: "+1987654321"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin or teacher required)
 *       500:
 *         description: Internal server error
 */
// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin, Teacher)
router.get('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const [students] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        s.date_of_birth,
        s.gender,
        s.emergency_contact,
        s.created_at,
        u.name,
        u.email,
        u.phone,
        u.address,
        p.name as parent_name,
        p.email as parent_email,
        p.phone as parent_phone
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN users p ON s.parent_id = p.id
      ORDER BY s.created_at DESC
    `);

    res.json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/students/{id}:
 *   get:
 *     summary: Get student by ID
 *     description: Retrieves a specific student's information by ID. Students can only access their own data, parents can access their children's data, and admins/teachers can access any student data.
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved student information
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
 *                     roll_number:
 *                       type: string
 *                       example: "2024001"
 *                     grade:
 *                       type: string
 *                       example: "10"
 *                     class:
 *                       type: string
 *                       example: "A"
 *                     date_of_birth:
 *                       type: string
 *                       format: date
 *                       example: "2008-05-15"
 *                     gender:
 *                       type: string
 *                       enum: [male, female, other]
 *                       example: "male"
 *                     emergency_contact:
 *                       type: string
 *                       example: "+1234567890"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-15T10:30:00Z"
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     email:
 *                       type: string
 *                       example: "john.doe@student.com"
 *                     phone:
 *                       type: string
 *                       nullable: true
 *                     address:
 *                       type: string
 *                       nullable: true
 *                     parent_name:
 *                       type: string
 *                       nullable: true
 *                     parent_email:
 *                       type: string
 *                       nullable: true
 *                     parent_phone:
 *                       type: string
 *                       nullable: true
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Not authorized to access this student data
 *       404:
 *         description: Student not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is requesting their own student data, is admin, or is a teacher
    if (req.user.role === 'student') {
      const [studentCheck] = await pool.execute(
        'SELECT user_id FROM students WHERE id = ?',
        [id]
      );
      
      if (studentCheck.length === 0 || studentCheck[0].user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this student data'
        });
      }
    } else if (req.user.role === 'parent') {
      const [studentCheck] = await pool.execute(
        'SELECT parent_id FROM students WHERE id = ?',
        [id]
      );
      
      if (studentCheck.length === 0 || studentCheck[0].parent_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this student data'
        });
      }
    } else if (!['admin', 'teacher'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access student data'
      });
    }

    const [students] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        s.date_of_birth,
        s.gender,
        s.emergency_contact,
        s.created_at,
        u.name,
        u.email,
        u.phone,
        u.address,
        p.name as parent_name,
        p.email as parent_email,
        p.phone as parent_phone
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN users p ON s.parent_id = p.id
      WHERE s.id = ?
    `, [id]);

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    res.json({
      success: true,
      data: students[0]
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/students:
 *   post:
 *     summary: Create a new student
 *     description: Creates a new student profile linked to an existing user account (admin only)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - roll_number
 *               - grade
 *               - class
 *               - date_of_birth
 *               - gender
 *             properties:
 *               user_id:
 *                 type: integer
 *                 description: ID of the user account to link to this student profile
 *                 example: 5
 *               roll_number:
 *                 type: string
 *                 description: Unique student roll number
 *                 example: "2024001"
 *               grade:
 *                 type: string
 *                 description: Student's grade level
 *                 example: "10"
 *               class:
 *                 type: string
 *                 description: Student's class section
 *                 example: "A"
 *               parent_id:
 *                 type: integer
 *                 description: ID of the parent user account
 *                 example: 3
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Student's date of birth
 *                 example: "2008-05-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Student's gender
 *                 example: "male"
 *               emergency_contact:
 *                 type: string
 *                 description: Emergency contact phone number
 *                 example: "+1234567890"
 *     responses:
 *       201:
 *         description: Student created successfully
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
 *                     user_id:
 *                       type: integer
 *                       example: 5
 *                     roll_number:
 *                       type: string
 *                       example: "2024001"
 *                     grade:
 *                       type: string
 *                       example: "10"
 *                     class:
 *                       type: string
 *                       example: "A"
 *                     parent_id:
 *                       type: integer
 *                       nullable: true
 *                       example: 3
 *                     date_of_birth:
 *                       type: string
 *                       format: date
 *                       example: "2008-05-15"
 *                     gender:
 *                       type: string
 *                       example: "male"
 *                     emergency_contact:
 *                       type: string
 *                       nullable: true
 *                       example: "+1234567890"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-20T14:30:00Z"
 *       400:
 *         description: Bad request - validation errors or user already has student profile
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
// @desc    Create student
// @route   POST /api/students
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('user_id').isInt().withMessage('User ID is required'),
  body('roll_number').notEmpty().withMessage('Roll number is required'),
  body('grade').notEmpty().withMessage('Grade is required'),
  body('class').notEmpty().withMessage('Class is required'),
  body('date_of_birth').isISO8601().withMessage('Valid date of birth is required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Valid gender is required')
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
      user_id,
      roll_number,
      grade,
      class: className,
      parent_id,
      date_of_birth,
      gender,
      emergency_contact
    } = req.body;

    // Check if user exists and is a student
    const [users] = await pool.execute(
      'SELECT id, role FROM users WHERE id = ?',
      [user_id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    if (users[0].role !== 'student') {
      return res.status(400).json({
        success: false,
        error: 'User must have student role'
      });
    }

    // Check if roll number already exists
    const [existingStudents] = await pool.execute(
      'SELECT id FROM students WHERE roll_number = ?',
      [roll_number]
    );

    if (existingStudents.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Roll number already exists'
      });
    }

    // Check if student already exists for this user
    const [existingStudent] = await pool.execute(
      'SELECT id FROM students WHERE user_id = ?',
      [user_id]
    );

    if (existingStudent.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Student already exists for this user'
      });
    }

    // Create student
    const [result] = await pool.execute(`
      INSERT INTO students (user_id, roll_number, grade, class, parent_id, date_of_birth, gender, emergency_contact)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [user_id, roll_number, grade, className, parent_id || null, date_of_birth, gender, emergency_contact || null]);

    // Get created student
    const [newStudents] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        s.date_of_birth,
        s.gender,
        s.emergency_contact,
        s.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newStudents[0]
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/students/{id}:
 *   put:
 *     summary: Update student information
 *     description: Updates a student's profile information (admin and teacher access)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               grade:
 *                 type: string
 *                 description: Student's grade level
 *                 example: "11"
 *               class:
 *                 type: string
 *                 description: Student's class section
 *                 example: "B"
 *               parent_id:
 *                 type: integer
 *                 description: ID of the parent user account
 *                 example: 4
 *               date_of_birth:
 *                 type: string
 *                 format: date
 *                 description: Student's date of birth
 *                 example: "2008-05-15"
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Student's gender
 *                 example: "female"
 *               emergency_contact:
 *                 type: string
 *                 description: Emergency contact phone number
 *                 example: "+1987654321"
 *     responses:
 *       200:
 *         description: Student updated successfully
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
 *                     user_id:
 *                       type: integer
 *                       example: 5
 *                     roll_number:
 *                       type: string
 *                       example: "2024001"
 *                     grade:
 *                       type: string
 *                       example: "11"
 *                     class:
 *                       type: string
 *                       example: "B"
 *                     parent_id:
 *                       type: integer
 *                       nullable: true
 *                       example: 4
 *                     date_of_birth:
 *                       type: string
 *                       format: date
 *                       example: "2008-05-15"
 *                     gender:
 *                       type: string
 *                       example: "female"
 *                     emergency_contact:
 *                       type: string
 *                       nullable: true
 *                       example: "+1987654321"
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - validation errors or no fields to update
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Student not found
 *       500:
 *         description: Internal server error
 */
// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('grade').optional().notEmpty().withMessage('Grade cannot be empty'),
  body('class').optional().notEmpty().withMessage('Class cannot be empty'),
  body('date_of_birth').optional().isISO8601().withMessage('Valid date of birth is required'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Valid gender is required')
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
      grade,
      class: className,
      parent_id,
      date_of_birth,
      gender,
      emergency_contact
    } = req.body;

    // Check if student exists
    const [existingStudents] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existingStudents.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (grade) {
      updateFields.push('grade = ?');
      updateValues.push(grade);
    }
    if (className) {
      updateFields.push('class = ?');
      updateValues.push(className);
    }
    if (parent_id !== undefined) {
      updateFields.push('parent_id = ?');
      updateValues.push(parent_id);
    }
    if (date_of_birth) {
      updateFields.push('date_of_birth = ?');
      updateValues.push(date_of_birth);
    }
    if (gender) {
      updateFields.push('gender = ?');
      updateValues.push(gender);
    }
    if (emergency_contact !== undefined) {
      updateFields.push('emergency_contact = ?');
      updateValues.push(emergency_contact);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE students SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated student
    const [updatedStudents] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        s.date_of_birth,
        s.gender,
        s.emergency_contact,
        s.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedStudents[0]
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/students/{id}:
 *   delete:
 *     summary: Delete student
 *     description: Permanently deletes a student profile from the system (admin only)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Student ID to delete
 *         example: 1
 *     responses:
 *       200:
 *         description: Student deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Student deleted successfully"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: Student not found
 *       500:
 *         description: Internal server error
 */
// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if student exists
    const [existingStudents] = await pool.execute(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existingStudents.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Delete student
    await pool.execute('DELETE FROM students WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




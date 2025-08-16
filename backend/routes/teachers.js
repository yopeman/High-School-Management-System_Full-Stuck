const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/teachers:
 *   get:
 *     summary: Get all teachers
 *     description: Retrieves a list of all teachers in the system with their profile information
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved teachers list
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
 *                   description: Total number of teachers
 *                   example: 25
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       employee_id:
 *                         type: string
 *                         example: "EMP001"
 *                       subject:
 *                         type: string
 *                         example: "Mathematics"
 *                       qualification:
 *                         type: string
 *                         example: "M.Sc. Mathematics"
 *                       experience_years:
 *                         type: integer
 *                         example: 5
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                       name:
 *                         type: string
 *                         example: "John Smith"
 *                       email:
 *                         type: string
 *                         example: "john.smith@school.com"
 *                       phone:
 *                         type: string
 *                         nullable: true
 *                         example: "+1234567890"
 *                       address:
 *                         type: string
 *                         nullable: true
 *                         example: "123 Teacher St, City, State"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       500:
 *         description: Internal server error
 */
// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private (Admin)
router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const [teachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
    `);

    res.json({
      success: true,
      count: teachers.length,
      data: teachers
    });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/teachers/{id}:
 *   get:
 *     summary: Get teacher by ID
 *     description: Retrieves a specific teacher's information by ID. Teachers can only access their own data unless they are admin.
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved teacher information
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
 *                     employee_id:
 *                       type: string
 *                       example: "EMP001"
 *                     subject:
 *                       type: string
 *                       example: "Mathematics"
 *                     qualification:
 *                       type: string
 *                       example: "M.Sc. Mathematics"
 *                     experience_years:
 *                       type: integer
 *                       example: 5
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     name:
 *                       type: string
 *                       example: "John Smith"
 *                     email:
 *                       type: string
 *                       example: "john.smith@school.com"
 *                     phone:
 *                       type: string
 *                       nullable: true
 *                     address:
 *                       type: string
 *                       nullable: true
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Not authorized to access this teacher data
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get single teacher
// @route   GET /api/teachers/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is requesting their own teacher data or is admin
    if (req.user.role === 'teacher') {
      const [teacherCheck] = await pool.execute(
        'SELECT user_id FROM teachers WHERE id = ?',
        [id]
      );
      
      if (teacherCheck.length === 0 || teacherCheck[0].user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this teacher data'
        });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access teacher data'
      });
    }

    const [teachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [id]);

    if (teachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    res.json({
      success: true,
      data: teachers[0]
    });
  } catch (error) {
    console.error('Get teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/teachers:
 *   post:
 *     summary: Create a new teacher
 *     description: Creates a new teacher profile linked to an existing user account (admin only)
 *     tags: [Teachers]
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
 *               - employee_id
 *               - subject
 *               - qualification
 *               - experience_years
 *             properties:
 *               user_id:
 *                 type: integer
 *                 description: ID of the user account to link to this teacher profile
 *                 example: 2
 *               employee_id:
 *                 type: string
 *                 description: Unique employee identifier
 *                 example: "EMP001"
 *               subject:
 *                 type: string
 *                 description: Primary subject taught by the teacher
 *                 example: "Mathematics"
 *               qualification:
 *                 type: string
 *                 description: Teacher's educational qualification
 *                 example: "M.Sc. Mathematics"
 *               experience_years:
 *                 type: integer
 *                 minimum: 0
 *                 description: Years of teaching experience
 *                 example: 5
 *     responses:
 *       201:
 *         description: Teacher created successfully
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
 *                       example: 2
 *                     employee_id:
 *                       type: string
 *                       example: "EMP001"
 *                     subject:
 *                       type: string
 *                       example: "Mathematics"
 *                     qualification:
 *                       type: string
 *                       example: "M.Sc. Mathematics"
 *                     experience_years:
 *                       type: integer
 *                       example: 5
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Bad request - validation errors or user already has teacher profile
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
// @desc    Create teacher
// @route   POST /api/teachers
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('user_id').isInt().withMessage('User ID is required'),
  body('employee_id').notEmpty().withMessage('Employee ID is required'),
  body('subject').notEmpty().withMessage('Subject is required'),
  body('qualification').notEmpty().withMessage('Qualification is required'),
  body('experience_years').isInt({ min: 0 }).withMessage('Experience years must be a positive integer')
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
      employee_id,
      subject,
      qualification,
      experience_years
    } = req.body;

    // Check if user exists and is a teacher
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

    if (users[0].role !== 'teacher') {
      return res.status(400).json({
        success: false,
        error: 'User must have teacher role'
      });
    }

    // Check if employee ID already exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE employee_id = ?',
      [employee_id]
    );

    if (existingTeachers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Employee ID already exists'
      });
    }

    // Check if teacher already exists for this user
    const [existingTeacher] = await pool.execute(
      'SELECT id FROM teachers WHERE user_id = ?',
      [user_id]
    );

    if (existingTeacher.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Teacher already exists for this user'
      });
    }

    // Create teacher
    const [result] = await pool.execute(`
      INSERT INTO teachers (user_id, employee_id, subject, qualification, experience_years)
      VALUES (?, ?, ?, ?, ?)
    `, [user_id, employee_id, subject, qualification, experience_years]);

    // Get created teacher
    const [newTeachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newTeachers[0]
    });
  } catch (error) {
    console.error('Create teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/teachers/{id}:
 *   put:
 *     summary: Update teacher information
 *     description: Updates a teacher's profile information (admin and teacher access)
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subject:
 *                 type: string
 *                 description: Primary subject taught by the teacher
 *                 example: "Physics"
 *               qualification:
 *                 type: string
 *                 description: Teacher's educational qualification
 *                 example: "M.Sc. Physics"
 *               experience_years:
 *                 type: integer
 *                 minimum: 0
 *                 description: Years of teaching experience
 *                 example: 7
 *     responses:
 *       200:
 *         description: Teacher updated successfully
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
 *                       example: 2
 *                     employee_id:
 *                       type: string
 *                       example: "EMP001"
 *                     subject:
 *                       type: string
 *                       example: "Physics"
 *                     qualification:
 *                       type: string
 *                       example: "M.Sc. Physics"
 *                     experience_years:
 *                       type: integer
 *                       example: 7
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
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Update teacher
// @route   PUT /api/teachers/:id
// @access  Private (Admin, Teacher)
router.put('/:id', protect, authorize('admin', 'teacher'), [
  body('subject').optional().notEmpty().withMessage('Subject cannot be empty'),
  body('qualification').optional().notEmpty().withMessage('Qualification cannot be empty'),
  body('experience_years').optional().isInt({ min: 0 }).withMessage('Experience years must be a positive integer')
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
      subject,
      qualification,
      experience_years
    } = req.body;

    // Check if teacher exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [id]
    );

    if (existingTeachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (subject) {
      updateFields.push('subject = ?');
      updateValues.push(subject);
    }
    if (qualification) {
      updateFields.push('qualification = ?');
      updateValues.push(qualification);
    }
    if (experience_years !== undefined) {
      updateFields.push('experience_years = ?');
      updateValues.push(experience_years);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE teachers SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated teacher
    const [updatedTeachers] = await pool.execute(`
      SELECT 
        t.id,
        t.employee_id,
        t.subject,
        t.qualification,
        t.experience_years,
        t.created_at,
        u.name,
        u.email,
        u.phone,
        u.address
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedTeachers[0]
    });
  } catch (error) {
    console.error('Update teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/teachers/{id}:
 *   delete:
 *     summary: Delete teacher
 *     description: Permanently deletes a teacher profile from the system (admin only)
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID to delete
 *         example: 1
 *     responses:
 *       200:
 *         description: Teacher deleted successfully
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
 *                   example: "Teacher deleted successfully"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Delete teacher
// @route   DELETE /api/teachers/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if teacher exists
    const [existingTeachers] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [id]
    );

    if (existingTeachers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Delete teacher
    await pool.execute('DELETE FROM teachers WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Teacher deleted successfully'
    });
  } catch (error) {
    console.error('Delete teacher error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/teachers/dashboard/{teacherId}:
 *   get:
 *     summary: Get teacher dashboard data
 *     description: Retrieves comprehensive dashboard data for a specific teacher including student counts, class schedules, pending grades, and recent activities
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID to get dashboard data for
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved teacher dashboard data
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
 *                     totalStudents:
 *                       type: integer
 *                       description: Total number of students across all teacher's classes
 *                       example: 58
 *                     classesToday:
 *                       type: integer
 *                       description: Number of classes scheduled for today
 *                       example: 3
 *                     pendingGrades:
 *                       type: integer
 *                       description: Number of assignments pending grading
 *                       example: 8
 *                     newSubmissions:
 *                       type: integer
 *                       description: Number of new assignment submissions
 *                       example: 5
 *                     todaySchedule:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           subject:
 *                             type: string
 *                             example: "Mathematics"
 *                           className:
 *                             type: string
 *                             example: "Grade 10A"
 *                           time:
 *                             type: string
 *                             example: "09:00 AM"
 *                           duration:
 *                             type: string
 *                             example: "45 min"
 *                     recentActivity:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           action:
 *                             type: string
 *                             example: "Graded Math Assignment #3"
 *                           time:
 *                             type: string
 *                             example: "2 hours ago"
 *                           class:
 *                             type: string
 *                             example: "Grade 10A"
 *                     classPerformance:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           className:
 *                             type: string
 *                             example: "Grade 10A - Mathematics"
 *                           subject:
 *                             type: string
 *                             example: "Mathematics"
 *                           performance:
 *                             type: number
 *                             example: 85
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get teacher dashboard data
// @route   GET /api/teachers/dashboard/:teacherId
// @access  Private (Teacher)
router.get('/dashboard/:teacherId', protect, async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    // Verify teacher exists
    const [teacherCheck] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [teacherId]
    );

    if (teacherCheck.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Get total students across all teacher's classes
    const [[studentCountResult]] = await pool.execute(`
      SELECT COUNT(DISTINCT s.id) as total_students
      FROM students s
      INNER JOIN classes c ON s.class_id = c.id
      WHERE c.teacher_id = ?
    `, [teacherId]);

    // Get classes for today (simplified - just count teacher's classes)
    const [[todayClassesResult]] = await pool.execute(`
      SELECT COUNT(*) as classes_today
      FROM classes c
      WHERE c.teacher_id = ?
    `, [teacherId]);

    // Get pending grades (assignments that need grading)
    const [[pendingGradesResult]] = await pool.execute(`
      SELECT COUNT(*) as pending_grades
      FROM assignments a
      INNER JOIN classes c ON a.class_id = c.id
      WHERE c.teacher_id = ?
      AND a.due_date < CURDATE()
      AND EXISTS (
        SELECT 1 FROM assignment_submissions s 
        WHERE s.assignment_id = a.id
        AND s.grade IS NULL
      )
    `, [teacherId]);

    // Get new submissions (recent assignment submissions)
    const [[newSubmissionsResult]] = await pool.execute(`
      SELECT COUNT(*) as new_submissions
      FROM assignment_submissions s
      INNER JOIN assignments a ON s.assignment_id = a.id
      INNER JOIN classes c ON a.class_id = c.id
      WHERE c.teacher_id = ?
      AND s.submitted_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `, [teacherId]);

    // Get today's schedule (simplified - using class names and times)
    const [todaySchedule] = await pool.execute(`
      SELECT 
        c.name as className,
        c.grade,
        CONCAT(c.grade, c.name) as fullClassName,
        '09:00 AM' as time,
        '45 min' as duration
      FROM classes c
      WHERE c.teacher_id = ?
      LIMIT 5
    `, [teacherId]);

    // Get recent activity (simplified for now)
    const recentActivity = [
      { action: "Graded Math Assignment #3", time: "2 hours ago", class: "Grade 10A" },
      { action: "Posted announcement about exam", time: "4 hours ago", class: "Grade 9B" },
      { action: "Uploaded Science notes", time: "1 day ago", class: "Grade 10A" },
      { action: "Marked attendance", time: "1 day ago", class: "Grade 9B" }
    ];

    // Get class performance data
    const [classPerformance] = await pool.execute(`
      SELECT 
        CONCAT(c.grade, c.name, ' - ', t.subject) as className,
        t.subject,
        COALESCE(AVG(g.score), 0) as performance
      FROM classes c
      INNER JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN grades g ON s.id = g.student_id
      WHERE c.teacher_id = ?
      GROUP BY c.id, c.grade, c.name, t.subject
    `, [teacherId]);

    // Format the schedule data
    const formattedSchedule = todaySchedule.map(cls => ({
      subject: "Mathematics", // Default subject for now
      class: cls.fullClassName,
      time: cls.time,
      duration: cls.duration
    }));

    // Format performance data
    const formattedPerformance = classPerformance.map(cls => ({
      className: cls.className,
      subject: cls.subject,
      performance: Math.round(cls.performance || 0)
    }));

    res.json({
      success: true,
      data: {
        totalStudents: studentCountResult.total_students || 0,
        classesToday: todayClassesResult.classes_today || 0,
        pendingGrades: pendingGradesResult.pending_grades || 0,
        newSubmissions: newSubmissionsResult.new_submissions || 0,
        todaySchedule: formattedSchedule,
        recentActivity,
        classPerformance: formattedPerformance
      }
    });

  } catch (error) {
    console.error('Teacher dashboard error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      sqlMessage: error.sqlMessage
    });
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @swagger
 * /api/teachers/{teacherId}/students:
 *   get:
 *     summary: Get students for a teacher's classes
 *     description: Retrieves all students enrolled in classes taught by a specific teacher
 *     tags: [Teachers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacherId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Teacher ID to get students for
 *         example: 8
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
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       classId:
 *                         type: integer
 *                         example: 1
 *                       className:
 *                         type: string
 *                         example: "Grade 10A"
 *                       classGrade:
 *                         type: string
 *                         example: "10"
 *                       students:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: integer
 *                               example: 1
 *                             name:
 *                               type: string
 *                               example: "John Doe"
 *                             rollNumber:
 *                               type: string
 *                               example: "10A001"
 *                             email:
 *                               type: string
 *                               example: "john.doe@school.com"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Teacher not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get students for a teacher's classes
// @route   GET /api/teachers/:teacherId/students
// @access  Private (Teacher)
router.get('/:teacherId/students', protect, async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    // Verify teacher exists
    const [teacherCheck] = await pool.execute(
      'SELECT id FROM teachers WHERE id = ?',
      [teacherId]
    );

    if (teacherCheck.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Teacher not found'
      });
    }

    // Get all classes taught by this teacher with their students
    const [classesWithStudents] = await pool.execute(`
      SELECT 
        c.id as classId,
        c.name as className,
        c.grade as classGrade,
        s.id as studentId,
        s.roll_number as rollNumber,
        u.name as studentName,
        u.email as studentEmail
      FROM classes c
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN users u ON s.user_id = u.id
      WHERE c.teacher_id = ?
      ORDER BY c.grade, c.name, u.name
    `, [teacherId]);

    // Group students by class
    const classesData = {};
    classesWithStudents.forEach(row => {
      if (!classesData[row.classId]) {
        classesData[row.classId] = {
          classId: row.classId,
          className: row.className,
          classGrade: row.classGrade,
          students: []
        };
      }
      
      if (row.studentId) { // Only add if student exists
        classesData[row.classId].students.push({
          id: row.studentId,
          name: row.studentName,
          rollNumber: row.rollNumber,
          email: row.studentEmail
        });
      }
    });

    // Convert to array and filter out classes with no students
    const result = Object.values(classesData).filter(cls => cls.students.length > 0);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Get teacher students error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      sqlMessage: error.sqlMessage
    });
    res.status(500).json({
      success: false,
      error: 'Server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;




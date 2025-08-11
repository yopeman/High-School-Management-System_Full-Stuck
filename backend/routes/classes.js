const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/classes:
 *   get:
 *     summary: Get all classes
 *     description: Retrieves a list of all classes in the system with teacher information
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved classes list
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
 *                   description: Total number of classes
 *                   example: 12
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
 *                         example: "A"
 *                       grade:
 *                         type: string
 *                         example: "10"
 *                       capacity:
 *                         type: integer
 *                         example: 30
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00Z"
 *                       employee_id:
 *                         type: string
 *                         nullable: true
 *                         example: "EMP001"
 *                       teacher_name:
 *                         type: string
 *                         nullable: true
 *                         example: "John Smith"
 *                       teacher_email:
 *                         type: string
 *                         nullable: true
 *                         example: "john.smith@school.com"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       500:
 *         description: Internal server error
 */
// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const [classes] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email,
        COUNT(s.id) as student_count
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      LEFT JOIN students s ON c.id = s.class_id
      GROUP BY c.id, c.name, c.grade, c.capacity, c.created_at, t.employee_id, u.name, u.email
      ORDER BY c.grade, c.name
    `);

    res.json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

/**
 * @swagger
 * /api/classes/{id}:
 *   get:
 *     summary: Get class by ID
 *     description: Retrieves a specific class's information including teacher details and enrolled students
 *     tags: [Classes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Class ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Successfully retrieved class information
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
 *                       example: "A"
 *                     grade:
 *                       type: string
 *                       example: "10"
 *                     capacity:
 *                       type: integer
 *                       example: 30
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     employee_id:
 *                       type: string
 *                       nullable: true
 *                     teacher_name:
 *                       type: string
 *                       nullable: true
 *                     teacher_email:
 *                       type: string
 *                       nullable: true
 *                     students:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           student_id:
 *                             type: integer
 *                           student_name:
 *                             type: string
 *                           roll_number:
 *                             type: string
 *                           email:
 *                             type: string
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       404:
 *         description: Class not found
 *       500:
 *         description: Internal server error
 */
// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    const [classes] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [id]);

    if (classes.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Get students in this class
    const [students] = await pool.execute(`
      SELECT 
        s.id,
        s.roll_number,
        s.grade,
        s.class,
        u.name,
        u.email,
        u.phone,
        s.date_of_birth,
        s.gender
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.class_id = ?
    `, [id]);

    const classData = {
      ...classes[0],
      students
    };

    res.json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Get class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Create class
// @route   POST /api/classes
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('Class name is required'),
  body('grade').notEmpty().withMessage('Grade is required'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, grade, capacity, teacher_id } = req.body;

    // Check if class already exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE name = ? AND grade = ?',
      [name, grade]
    );

    if (existingClasses.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Class already exists for this grade'
      });
    }

    // Check if teacher exists (if provided)
    if (teacher_id) {
      const [existingTeachers] = await pool.execute(
        'SELECT id FROM teachers WHERE id = ?',
        [teacher_id]
      );

      if (existingTeachers.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }
    }

    // Create class
    const [result] = await pool.execute(`
      INSERT INTO classes (name, grade, teacher_id, capacity)
      VALUES (?, ?, ?, ?)
    `, [name, grade, teacher_id || null, capacity]);

    // Get created class
    const [newClasses] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [result.insertId]);

    res.status(201).json({
      success: true,
      data: newClasses[0]
    });
  } catch (error) {
    console.error('Create class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), [
  body('name').optional().notEmpty().withMessage('Class name cannot be empty'),
  body('grade').optional().notEmpty().withMessage('Grade cannot be empty'),
  body('capacity').optional().isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer')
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
    const { name, grade, capacity, teacher_id } = req.body;

    // Check if class exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE id = ?',
      [id]
    );

    if (existingClasses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Check if new name/grade combination already exists (if updating)
    if (name || grade) {
      const currentClass = await pool.execute(
        'SELECT name, grade FROM classes WHERE id = ?',
        [id]
      );
      
      const newName = name || currentClass[0][0].name;
      const newGrade = grade || currentClass[0][0].grade;

      const [duplicateClasses] = await pool.execute(
        'SELECT id FROM classes WHERE name = ? AND grade = ? AND id != ?',
        [newName, newGrade, id]
      );

      if (duplicateClasses.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Class already exists for this grade'
        });
      }
    }

    // Check if teacher exists (if provided)
    if (teacher_id) {
      const [existingTeachers] = await pool.execute(
        'SELECT id FROM teachers WHERE id = ?',
        [teacher_id]
      );

      if (existingTeachers.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Teacher not found'
        });
      }
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (grade) {
      updateFields.push('grade = ?');
      updateValues.push(grade);
    }
    if (capacity) {
      updateFields.push('capacity = ?');
      updateValues.push(capacity);
    }
    if (teacher_id !== undefined) {
      updateFields.push('teacher_id = ?');
      updateValues.push(teacher_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    updateValues.push(id);

    await pool.execute(
      `UPDATE classes SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated class
    const [updatedClasses] = await pool.execute(`
      SELECT 
        c.id,
        c.name,
        c.grade,
        c.capacity,
        c.created_at,
        t.employee_id,
        u.name as teacher_name,
        u.email as teacher_email
      FROM classes c
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      WHERE c.id = ?
    `, [id]);

    res.json({
      success: true,
      data: updatedClasses[0]
    });
  } catch (error) {
    console.error('Update class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if class exists
    const [existingClasses] = await pool.execute(
      'SELECT id FROM classes WHERE id = ?',
      [id]
    );

    if (existingClasses.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Class not found'
      });
    }

    // Check if there are students in this class
    const [students] = await pool.execute(`
      SELECT COUNT(*) as count FROM students s
      WHERE s.class_id = ?
    `, [id]);

    if (students[0].count > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete class with enrolled students'
      });
    }

    // Delete class
    await pool.execute('DELETE FROM classes WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Delete class error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Assign students to classes randomly
// @route   POST /api/classes/assign-random
// @access  Private (Admin only)
router.post('/assign-random', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('Starting random assignment...');
    
    // Get all students without class assignment
    const [studentsWithoutClass] = await pool.execute(`
      SELECT s.id, s.grade, s.roll_number, u.name
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.class_id IS NULL
    `);
    
    if (studentsWithoutClass.length === 0) {
      return res.json({
        success: true,
        message: 'All students are already assigned to classes',
        assigned: 0
      });
    }
    
    // Group students by grade
    const studentsByGrade = {};
    studentsWithoutClass.forEach(student => {
      if (!studentsByGrade[student.grade]) {
        studentsByGrade[student.grade] = [];
      }
      studentsByGrade[student.grade].push(student);
    });
    
    let totalAssigned = 0;
    const assignments = [];
    
    // Process each grade
    for (const [grade, students] of Object.entries(studentsByGrade)) {
      // Get available classes for this grade
      const [availableClasses] = await pool.execute(`
        SELECT c.id, c.name, c.capacity,
               COUNT(s.id) as current_students
        FROM classes c
        LEFT JOIN students s ON c.id = s.class_id
        WHERE c.grade = ?
        GROUP BY c.id, c.name, c.capacity
        HAVING current_students < c.capacity
        ORDER BY current_students ASC
      `, [grade]);
      
      if (availableClasses.length === 0) {
        continue;
      }
      
      // Shuffle students for random assignment
      const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
      
      let classIndex = 0;
      for (const student of shuffledStudents) {
        const targetClass = availableClasses[classIndex];
        
        // Check if class still has capacity
        const [capacityCheck] = await pool.execute(`
          SELECT COUNT(*) as current_count
          FROM students
          WHERE class_id = ?
        `, [targetClass.id]);
        
        if (capacityCheck[0].current_count >= targetClass.capacity) {
          // Move to next class
          classIndex = (classIndex + 1) % availableClasses.length;
          continue;
        }
        
        // Assign student to class
        await pool.execute(`
          UPDATE students 
          SET class_id = ?, class = ?
          WHERE id = ?
        `, [targetClass.id, targetClass.name, student.id]);
        
        assignments.push({
          studentName: student.name,
          rollNumber: student.roll_number,
          className: targetClass.name,
          grade: grade
        });
        
        totalAssigned++;
        
        // Move to next class for even distribution
        classIndex = (classIndex + 1) % availableClasses.length;
      }
    }
    
    res.json({
      success: true,
      message: `Successfully assigned ${totalAssigned} students to classes`,
      assigned: totalAssigned,
      assignments: assignments
    });
    
  } catch (error) {
    console.error('Random assignment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;




const express = require('express');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get academic overview data
// @route   GET /api/academic/overview
// @access  Private (Admin, Teacher)
router.get('/overview', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get overall academic statistics
    const [overallStats] = await connection.execute(`
      SELECT 
        COUNT(DISTINCT g.student_id) as total_students,
        AVG(g.percentage) as overall_average,
        COUNT(g.id) as total_assessments,
        COUNT(DISTINCT g.subject_id) as subjects_taught
      FROM grades g
    `);

    // Get performance distribution
    const [performanceDistribution] = await connection.execute(`
      SELECT 
        CASE 
          WHEN avg_score >= 90 THEN 'excellent'
          WHEN avg_score >= 80 THEN 'good'
          WHEN avg_score >= 70 THEN 'average'
          WHEN avg_score >= 60 THEN 'poor'
          ELSE 'failing'
        END as performance_level,
        COUNT(*) as student_count
      FROM (
        SELECT student_id, AVG(percentage) as avg_score
        FROM grades
        GROUP BY student_id
      ) student_averages
      GROUP BY performance_level
    `);

    // Get top performers (students with GPA >= 3.5, assuming 4.0 scale)
    const [topPerformers] = await connection.execute(`
      SELECT 
        u.name as student_name,
        s.roll_number,
        c.name as class_name,
        c.grade,
        AVG(g.percentage) as gpa_percentage,
        ROUND(AVG(g.percentage) * 4.0 / 100, 2) as gpa_4_scale,
        COUNT(g.id) as total_assessments
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN classes c ON s.class_id = c.id
      JOIN grades g ON s.id = g.student_id
      GROUP BY s.id, u.name, s.roll_number, c.name, c.grade
      HAVING AVG(g.percentage) >= 87.5
      ORDER BY gpa_percentage DESC
      LIMIT 10
    `);

    // Get students at risk (GPA < 2.5 on 4.0 scale, which is ~62.5%)
    const [studentsAtRisk] = await connection.execute(`
      SELECT 
        s.id,
        u.name as student_name,
        s.roll_number,
        c.name as class_name,
        c.grade,
        AVG(g.percentage) as gpa_percentage,
        ROUND(AVG(g.percentage) * 4.0 / 100, 2) as gpa_4_scale,
        COUNT(g.id) as total_assessments,
        -- Get attendance rate
        COALESCE(att_stats.attendance_rate, 0) as attendance_rate
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN classes c ON s.class_id = c.id
      JOIN grades g ON s.id = g.student_id
      LEFT JOIN (
        SELECT 
          student_id,
          ROUND(
            COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*), 2
          ) as attendance_rate
        FROM attendance 
        GROUP BY student_id
      ) att_stats ON s.id = att_stats.student_id
      GROUP BY s.id, u.name, s.roll_number, c.name, c.grade, att_stats.attendance_rate
      HAVING AVG(g.percentage) < 62.5
      ORDER BY gpa_percentage ASC
    `);

    // Get subject performance overview
    const [subjectPerformance] = await connection.execute(`
      SELECT 
        sub.name as subject_name,
        sub.code as subject_code,
        AVG(g.percentage) as average_score,
        MAX(g.percentage) as highest_score,
        MIN(g.percentage) as lowest_score,
        COUNT(DISTINCT g.student_id) as students_enrolled,
        COUNT(g.id) as total_assessments,
        ROUND(
          COUNT(CASE WHEN g.percentage >= 60 THEN 1 END) * 100.0 / COUNT(g.id), 2
        ) as pass_rate
      FROM subjects sub
      JOIN grades g ON sub.id = g.subject_id
      GROUP BY sub.id, sub.name, sub.code
      ORDER BY average_score DESC
    `);

    // Get recent assignment statistics
    const [assignmentStats] = await connection.execute(`
      SELECT 
        COUNT(*) as total_assignments,
        COUNT(CASE WHEN due_date > NOW() THEN 1 END) as upcoming_assignments,
        COUNT(CASE WHEN due_date <= NOW() THEN 1 END) as past_due_assignments
      FROM assignments
    `);

    // Get class performance comparison
    const [classPerformance] = await connection.execute(`
      SELECT 
        c.name as class_name,
        c.grade,
        COUNT(DISTINCT s.id) as student_count,
        AVG(g.percentage) as class_average,
        COUNT(g.id) as total_assessments
      FROM classes c
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN grades g ON s.id = g.student_id
      GROUP BY c.id, c.name, c.grade
      HAVING COUNT(g.id) > 0
      ORDER BY class_average DESC
    `);

    connection.release();

    // Calculate performance metrics
    const excellentStudents = performanceDistribution.find(p => p.performance_level === 'excellent')?.student_count || 0;
    const atRiskStudents = studentsAtRisk.length;
    const totalStudentsWithGrades = overallStats[0].total_students;

    const response = {
      overview: {
        totalStudents: totalStudentsWithGrades,
        overallAverage: Math.round(overallStats[0].overall_average * 10) / 10,
        totalAssessments: overallStats[0].total_assessments,
        subjectsTaught: overallStats[0].subjects_taught,
        excellentStudents,
        atRiskStudents
      },
      performanceDistribution,
      topPerformers,
      studentsAtRisk,
      subjectPerformance,
      assignmentStats: assignmentStats[0],
      classPerformance
    };

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Academic overview error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get student academic details
// @route   GET /api/academic/student/:studentId
// @access  Private
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { studentId } = req.params;
    const connection = await pool.getConnection();

    // Get student basic info
    const [studentInfo] = await connection.execute(`
      SELECT 
        s.id,
        u.name as student_name,
        s.roll_number,
        c.name as class_name,
        c.grade,
        s.date_of_birth,
        s.gender
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN classes c ON s.class_id = c.id
      WHERE s.id = ?
    `, [studentId]);

    if (studentInfo.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Get student grades by subject
    const [subjectGrades] = await connection.execute(`
      SELECT 
        sub.name as subject_name,
        sub.code as subject_code,
        AVG(g.percentage) as average_score,
        MAX(g.percentage) as highest_score,
        MIN(g.percentage) as lowest_score,
        COUNT(g.id) as assessment_count,
        -- Get letter grade based on average
        CASE 
          WHEN AVG(g.percentage) >= 90 THEN 'A'
          WHEN AVG(g.percentage) >= 80 THEN 'B'
          WHEN AVG(g.percentage) >= 70 THEN 'C'
          WHEN AVG(g.percentage) >= 60 THEN 'D'
          ELSE 'F'
        END as letter_grade
      FROM subjects sub
      JOIN grades g ON sub.id = g.subject_id
      WHERE g.student_id = ?
      GROUP BY sub.id, sub.name, sub.code
      ORDER BY average_score DESC
    `, [studentId]);

    // Get recent grades
    const [recentGrades] = await connection.execute(`
      SELECT 
        g.assessment_name,
        g.assessment_type,
        g.score,
        g.max_score,
        g.percentage,
        g.created_at,
        sub.name as subject_name
      FROM grades g
      JOIN subjects sub ON g.subject_id = sub.id
      WHERE g.student_id = ?
      ORDER BY g.created_at DESC
      LIMIT 10
    `, [studentId]);

    // Get attendance summary
    const [attendanceSummary] = await connection.execute(`
      SELECT 
        status,
        COUNT(*) as count
      FROM attendance
      WHERE student_id = ?
      GROUP BY status
    `, [studentId]);

    connection.release();

    // Calculate GPA
    const overallGPA = subjectGrades.length > 0 
      ? Math.round(subjectGrades.reduce((sum, subject) => sum + subject.average_score, 0) / subjectGrades.length * 10) / 10
      : 0;

    const response = {
      student: studentInfo[0],
      overallGPA,
      subjectGrades,
      recentGrades,
      attendanceSummary
    };

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Student academic details error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @desc    Get subject performance chart data
// @route   GET /api/academic/subject-performance
// @access  Private (Admin, Teacher)
router.get('/subject-performance', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const connection = await pool.getConnection();

    const [chartData] = await connection.execute(`
      SELECT 
        sub.name as subject,
        AVG(g.percentage) as average,
        MAX(g.percentage) as highest,
        MIN(g.percentage) as lowest,
        ROUND(
          COUNT(CASE WHEN g.percentage >= 60 THEN 1 END) * 100.0 / COUNT(g.id), 0
        ) as passRate
      FROM subjects sub
      JOIN grades g ON sub.id = g.subject_id
      GROUP BY sub.id, sub.name
      ORDER BY average DESC
    `);

    connection.release();

    res.json({
      success: true,
      data: chartData
    });

  } catch (error) {
    console.error('Subject performance chart error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;

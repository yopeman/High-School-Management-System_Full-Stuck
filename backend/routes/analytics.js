const express = require('express');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/analytics/summary:
 *   get:
 *     summary: Get admin dashboard summary metrics
 *     description: Retrieves key performance indicators including student count, teacher count, attendance rate, and monthly revenue
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved dashboard summary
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
 *                       description: Total number of students
 *                       example: 150
 *                     activeTeachers:
 *                       type: integer
 *                       description: Total number of active teachers
 *                       example: 25
 *                     monthlyRevenue:
 *                       type: number
 *                       description: Monthly revenue amount
 *                       example: 0
 *                     attendanceRate:
 *                       type: number
 *                       description: Attendance rate percentage for last 30 days
 *                       example: 92.5
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       500:
 *         description: Internal server error
 */
// @desc    Get admin dashboard summary metrics
// @route   GET /api/analytics/summary
// @access  Private (admin)
router.get('/summary', protect, authorize('admin'), async (req, res) => {
  try {
    // Count by user roles to reflect all accounts that exist, regardless of profile rows
    const [[studentsCountRow]] = await pool.execute("SELECT COUNT(*) AS total FROM users WHERE role = 'student'");
    const [[teachersCountRow]] = await pool.execute("SELECT COUNT(*) AS total FROM users WHERE role = 'teacher'");

    // Attendance rate (last 30 days)
    const [[attendanceTotalRow]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM attendance WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
    );
    const [[attendancePresentRow]] = await pool.execute(
      `SELECT COUNT(*) AS present FROM attendance WHERE status = 'present' AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
    );
    const attendanceTotal = attendanceTotalRow.total || 0;
    const attendancePresent = attendancePresentRow.present || 0;
    const attendanceRate = attendanceTotal > 0 ? Math.round((attendancePresent / attendanceTotal) * 1000) / 10 : null; // one decimal

    // Monthly revenue placeholder (no fees table yet)
    const monthlyRevenue = 0;

    res.json({
      success: true,
      data: {
        totalStudents: studentsCountRow?.total || 0,
        activeTeachers: teachersCountRow?.total || 0,
        monthlyRevenue,
        attendanceRate,
      },
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ success: false, error: error.message || 'Server error' });
  }
});

/**
 * @swagger
 * /api/analytics/attendance:
 *   get:
 *     summary: Get attendance analytics data
 *     description: Retrieves comprehensive attendance analytics including today's stats, yesterday's comparison, class overview, student details, and attendance alerts
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved attendance analytics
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
 *                     today:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           description: Total attendance records for today
 *                           example: 150
 *                         present:
 *                           type: integer
 *                           description: Number of present students today
 *                           example: 142
 *                         absent:
 *                           type: integer
 *                           description: Number of absent students today
 *                           example: 5
 *                         late:
 *                           type: integer
 *                           description: Number of late students today
 *                           example: 3
 *                         percentage:
 *                           type: integer
 *                           description: Attendance percentage for today
 *                           example: 95
 *                     yesterday:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 150
 *                         present:
 *                           type: integer
 *                           example: 140
 *                         absent:
 *                           type: integer
 *                           example: 8
 *                         late:
 *                           type: integer
 *                           example: 2
 *                     classAttendance:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           class:
 *                             type: string
 *                             example: "10A"
 *                           present:
 *                             type: integer
 *                             example: 25
 *                           absent:
 *                             type: integer
 *                             example: 2
 *                           late:
 *                             type: integer
 *                             example: 1
 *                           total:
 *                             type: integer
 *                             example: 28
 *                           percentage:
 *                             type: integer
 *                             example: 89
 *                     studentAttendance:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "abc123def"
 *                           student:
 *                             type: string
 *                             example: "John Doe"
 *                           class:
 *                             type: string
 *                             example: "10A"
 *                           present:
 *                             type: integer
 *                             example: 25
 *                           absent:
 *                             type: integer
 *                             example: 2
 *                           late:
 *                             type: integer
 *                             example: 1
 *                           total:
 *                             type: integer
 *                             example: 28
 *                           percentage:
 *                             type: integer
 *                             example: 89
 *                           lastAbsent:
 *                             type: string
 *                             format: date
 *                             example: "2024-01-15"
 *                     alerts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "xyz789abc"
 *                           student:
 *                             type: string
 *                             example: "Jane Smith"
 *                           class:
 *                             type: string
 *                             example: "9B"
 *                           attendanceRate:
 *                             type: number
 *                             example: 78.5
 *                           consecutiveAbsences:
 *                             type: integer
 *                             example: 3
 *                           lastAbsent:
 *                             type: string
 *                             format: date
 *                             example: "2024-01-20"
 *                           totalAbsences:
 *                             type: integer
 *                             example: 5
 *                           totalLates:
 *                             type: integer
 *                             example: 2
 *                           totalPresent:
 *                             type: integer
 *                             example: 18
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions (admin required)
 *       500:
 *         description: Internal server error
 */
// @desc    Get attendance analytics data for attendance page
// @route   GET /api/analytics/attendance
// @access  Private (admin)
router.get('/attendance', protect, authorize('admin'), async (req, res) => {
  try {
    // Get today's attendance summary
    const [[todayStats]] = await pool.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance 
      WHERE date = CURDATE()
    `);

    // Get yesterday's attendance for comparison
    const [[yesterdayStats]] = await pool.execute(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late
      FROM attendance 
      WHERE date = DATE_SUB(CURDATE(), INTERVAL 1 DAY)
    `);

    // Get class attendance overview
    const [classAttendance] = await pool.execute(`
      SELECT 
        c.name as class_name,
        c.grade,
        COUNT(a.id) as total_records,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late
      FROM classes c
      LEFT JOIN attendance a ON c.id = a.class_id AND a.date = CURDATE()
      GROUP BY c.id, c.name, c.grade
      ORDER BY c.grade, c.name
    `);

    // Get student attendance data for the table
    const [studentAttendance] = await pool.execute(`
      SELECT 
        u.name as student_name,
        c.name as class_name,
        c.grade,
        COUNT(a.id) as total_days,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_days,
        MAX(CASE WHEN a.status = 'absent' THEN a.date END) as last_absent_date
      FROM users u
      JOIN students s ON u.id = s.user_id
      LEFT JOIN classes c ON s.class = c.name
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE u.role = 'student' AND a.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY u.id, u.name, c.name, c.grade
      ORDER BY c.grade, c.name, u.name
    `);

    // Get attendance alerts (students with attendance below 85%)
    const [attendanceAlerts] = await pool.execute(`
      SELECT 
        u.name as student_name,
        c.name as class_name,
        c.grade,
        COUNT(a.id) as total_days,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_days,
        ROUND((SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 1) as attendance_rate
      FROM users u
      JOIN students s ON u.id = s.user_id
      LEFT JOIN classes c ON s.class = c.name
      LEFT JOIN attendance a ON s.id = a.student_id
      WHERE u.role = 'student' AND a.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY u.id, u.name, c.name, c.grade
      HAVING attendance_rate < 85 OR attendance_rate IS NULL
      ORDER BY attendance_rate ASC, absent_days DESC
      LIMIT 10
    `);

    // Calculate percentages and format data
    const todayData = {
      total: todayStats.total || 0,
      present: todayStats.present || 0,
      absent: todayStats.absent || 0,
      late: todayStats.late || 0,
      percentage: todayStats.total > 0 ? Math.round(((todayStats.present || 0) / todayStats.total) * 100) : 0
    };

    const yesterdayData = {
      total: yesterdayStats.total || 0,
      present: yesterdayStats.present || 0,
      absent: yesterdayStats.absent || 0,
      late: yesterdayStats.late || 0
    };

    const classAttendanceFormatted = classAttendance.map(cls => ({
      class: `${cls.grade} ${cls.class_name}`,
      present: cls.present || 0,
      absent: cls.absent || 0,
      late: cls.late || 0,
      total: cls.total_records || 0,
      percentage: cls.total_records > 0 ? Math.round(((cls.present || 0) / cls.total_records) * 100) : 0
    }));

    const studentAttendanceFormatted = studentAttendance.map(student => ({
      id: Math.random().toString(36).substr(2, 9), // Generate unique ID for frontend
      student: student.student_name,
      class: `${student.grade} ${student.class_name}`,
      present: student.present_days || 0,
      absent: student.absent_days || 0,
      late: student.late_days || 0,
      total: student.total_days || 0,
      percentage: student.total_days > 0 ? Math.round(((student.present_days || 0) / student.total_days) * 100) : 0,
      lastAbsent: student.last_absent_date || null
    }));

    const alertsFormatted = attendanceAlerts.map(alert => ({
      id: Math.random().toString(36).substr(2, 9), // Generate unique ID for frontend
      student: alert.student_name,
      class: `${alert.grade} ${alert.class_name}`,
      attendanceRate: alert.attendance_rate || 0,
      consecutiveAbsences: alert.absent_days || 0,
      lastAbsent: alert.last_absent_date || new Date().toISOString().split('T')[0],
      totalAbsences: alert.absent_days || 0,
      totalLates: alert.late_days || 0,
      totalPresent: alert.present_days || 0
    }));

    res.json({
      success: true,
      data: {
        today: todayData,
        yesterday: yesterdayData,
        classAttendance: classAttendanceFormatted,
        studentAttendance: studentAttendanceFormatted,
        alerts: alertsFormatted
      }
    });
  } catch (error) {
    console.error('Attendance analytics error:', error);
    res.status(500).json({ success: false, error: error.message || 'Server error' });
  }
});

module.exports = router;



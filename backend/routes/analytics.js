const express = require('express');
const { pool } = require('../config/database');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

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

module.exports = router;



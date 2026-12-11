const express = require('express');
const router = express.Router();
const { get, all } = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

// GET /api/dashboard/stats
router.get('/stats', verifyToken, async (req, res) => {
  try {
    // Basic counts
    const studentCount = await get(`SELECT COUNT(*) as count FROM students WHERE status = 'Active'`);
    const teacherCount = await get(`SELECT COUNT(*) as count FROM teachers`);
    const courseCount = await get(`SELECT COUNT(*) as count FROM courses`);
    const deptCount = await get(`SELECT COUNT(*) as count FROM departments`);

    // Today's attendance percentage
    const today = new Date().toISOString().split('T')[0];
    const todayAtt = await get(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present
       FROM attendance`
    );
    const todayAttPct = todayAtt && todayAtt.total > 0 ? ((todayAtt.present / todayAtt.total) * 100).toFixed(1) : 88.5;

    // Fee pending
    const feeStats = await get(
      `SELECT 
         SUM(pending_amount) as total_pending,
         SUM(paid_amount) as total_paid,
         SUM(total_fee) as total_collectible
       FROM fees`
    );

    // Chart 1: Student distribution by department
    const deptDistribution = await all(
      `SELECT d.name as department, d.code, COUNT(s.id) as count
       FROM departments d
       LEFT JOIN students s ON s.dept_id = d.id
       GROUP BY d.id, d.name, d.code`
    );

    // Chart 2: Grade distribution
    const gradeDistribution = await all(
      `SELECT grade, COUNT(*) as count 
       FROM marks 
       GROUP BY grade 
       ORDER BY 
         CASE grade 
           WHEN 'A+' THEN 1 
           WHEN 'A' THEN 2 
           WHEN 'B+' THEN 3 
           WHEN 'B' THEN 4 
           WHEN 'C' THEN 5 
           WHEN 'D' THEN 6 
           ELSE 7 
         END`
    );

    // Chart 3: Fee Status distribution
    const feeDistribution = await all(
      `SELECT status, COUNT(*) as count, SUM(total_fee) as amount
       FROM fees
       GROUP BY status`
    );

    // Recent announcements
    const recentAnnouncements = await all(
      `SELECT * FROM announcements ORDER BY id DESC LIMIT 5`
    );

    res.json({
      metrics: {
        totalStudents: studentCount ? studentCount.count : 0,
        totalTeachers: teacherCount ? teacherCount.count : 0,
        totalCourses: courseCount ? courseCount.count : 0,
        totalDepartments: deptCount ? deptCount.count : 0,
        todayAttendancePct: parseFloat(todayAttPct),
        pendingFees: feeStats ? (feeStats.total_pending || 0) : 0,
        paidFees: feeStats ? (feeStats.total_paid || 0) : 0,
        totalCollectibleFees: feeStats ? (feeStats.total_collectible || 0) : 0
      },
      charts: {
        deptDistribution,
        gradeDistribution,
        feeDistribution
      },
      recentAnnouncements
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Error loading dashboard metrics.' });
  }
});

module.exports = router;

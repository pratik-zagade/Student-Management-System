const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/attendance - Fetch class attendance roster for marking/viewing
router.get('/', verifyToken, async (req, res) => {
  try {
    const { dept_id, course_id, subject_id, date } = req.query;
    const selectedDate = date || new Date().toISOString().split('T')[0];

    let studentConditions = ['1=1'];
    let params = [];

    if (dept_id) {
      studentConditions.push('s.dept_id = ?');
      params.push(dept_id);
    }
    if (course_id) {
      studentConditions.push('s.course_id = ?');
      params.push(course_id);
    }

    const students = await all(
      `SELECT s.id, s.student_id, s.full_name, s.avatar_url, d.name as dept_name, c.name as course_name
       FROM students s
       LEFT JOIN departments d ON s.dept_id = d.id
       LEFT JOIN courses c ON s.course_id = c.id
       WHERE ${studentConditions.join(' AND ')}
       ORDER BY s.student_id ASC`,
      params
    );

    // Fetch existing attendance records for date & subject
    let attendanceMap = {};
    if (subject_id) {
      const records = await all(
        `SELECT student_id, status FROM attendance WHERE subject_id = ? AND date = ?`,
        [subject_id, selectedDate]
      );
      records.forEach(r => {
        attendanceMap[r.student_id] = r.status;
      });
    }

    // Fetch student summary stats (Total classes & attendance % for each student)
    const summaryList = await Promise.all(students.map(async (stu) => {
      const stats = await get(
        `SELECT 
           COUNT(*) as total_classes,
           SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_count,
           SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent_count
         FROM attendance WHERE student_id = ? ${subject_id ? 'AND subject_id = ' + parseInt(subject_id) : ''}`,
        [stu.id]
      );

      const total = stats ? stats.total_classes : 0;
      const present = stats ? (stats.present_count || 0) : 0;
      const absent = stats ? (stats.absent_count || 0) : 0;
      const percentage = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 100.0;

      return {
        ...stu,
        current_status: attendanceMap[stu.id] || 'Present', // default to Present if not marked yet
        total_classes: total,
        present_count: present,
        absent_count: absent,
        attendance_percentage: percentage
      };
    }));

    res.json({
      date: selectedDate,
      subject_id: subject_id ? parseInt(subject_id) : null,
      students: summaryList
    });
  } catch (error) {
    console.error('Error getting attendance:', error);
    res.status(500).json({ message: 'Error retrieving attendance register.' });
  }
});

// POST /api/attendance - Bulk Save/Update Attendance
router.post('/', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { subject_id, date, records } = req.body;
    // records = [ { student_id: 1, status: 'Present' }, ... ]

    if (!subject_id || !date || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Subject ID, Date, and Attendance Records array are required.' });
    }

    const marked_by = req.user.id;

    for (const rec of records) {
      await run(
        `INSERT OR REPLACE INTO attendance (student_id, subject_id, date, status, marked_by)
         VALUES (?, ?, ?, ?, ?)`,
        [rec.student_id, subject_id, date, rec.status, marked_by]
      );
    }

    res.json({ message: `Attendance saved successfully for ${records.length} students on ${date}.` });
  } catch (error) {
    console.error('Error saving attendance:', error);
    res.status(500).json({ message: 'Failed to record attendance.' });
  }
});

module.exports = router;

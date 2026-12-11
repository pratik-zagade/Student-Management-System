const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

function calculateGradeAndResult(internal, external, maxInternal = 30, maxExternal = 70) {
  const total = (parseFloat(internal) || 0) + (parseFloat(external) || 0);
  const maxTotal = (parseFloat(maxInternal) || 30) + (parseFloat(maxExternal) || 70);
  const percentage = (total / maxTotal) * 100;

  let grade = 'F';
  if (percentage >= 90) grade = 'A+';
  else if (percentage >= 80) grade = 'A';
  else if (percentage >= 70) grade = 'B+';
  else if (percentage >= 60) grade = 'B';
  else if (percentage >= 50) grade = 'C';
  else if (percentage >= 40) grade = 'D';

  const result_status = percentage >= 40 ? 'Pass' : 'Fail';

  return {
    total_marks: total,
    percentage: parseFloat(percentage.toFixed(2)),
    grade,
    result_status
  };
}

// GET /api/marks - Fetch marks roster or individual student marksheet
router.get('/', verifyToken, async (req, res) => {
  try {
    const { student_id, subject_id, course_id, dept_id } = req.query;

    let conditions = ['1=1'];
    let params = [];

    if (student_id) {
      conditions.push('m.student_id = ?');
      params.push(student_id);
    }
    if (subject_id) {
      conditions.push('m.subject_id = ?');
      params.push(subject_id);
    }
    if (dept_id) {
      conditions.push('s.dept_id = ?');
      params.push(dept_id);
    }
    if (course_id) {
      conditions.push('s.course_id = ?');
      params.push(course_id);
    }

    const marks = await all(
      `SELECT m.*, 
              s.student_id as student_code, s.full_name as student_name, s.avatar_url,
              sub.name as subject_name, sub.code as subject_code, sub.max_internal, sub.max_external
       FROM marks m
       JOIN students s ON m.student_id = s.id
       JOIN subjects sub ON m.subject_id = sub.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY s.student_id ASC, sub.code ASC`,
      params
    );

    res.json({ marks });
  } catch (error) {
    console.error('Error fetching marks:', error);
    res.status(500).json({ message: 'Error retrieving marks list.' });
  }
});

// POST /api/marks - Save/Update Marks (Teacher or Admin)
router.post('/', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { student_id, subject_id, internal_marks, external_marks } = req.body;

    if (!student_id || !subject_id) {
      return res.status(400).json({ message: 'Student ID and Subject ID are required.' });
    }

    const subject = await get(`SELECT max_internal, max_external FROM subjects WHERE id = ?`, [subject_id]);
    const maxInt = subject ? subject.max_internal : 30;
    const maxExt = subject ? subject.max_external : 70;

    const calc = calculateGradeAndResult(internal_marks, external_marks, maxInt, maxExt);

    await run(
      `INSERT INTO marks (student_id, subject_id, internal_marks, external_marks, total_marks, percentage, grade, result_status, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(student_id, subject_id) DO UPDATE SET
         internal_marks = excluded.internal_marks,
         external_marks = excluded.external_marks,
         total_marks = excluded.total_marks,
         percentage = excluded.percentage,
         grade = excluded.grade,
         result_status = excluded.result_status,
         updated_at = CURRENT_TIMESTAMP`,
      [
        student_id,
        subject_id,
        parseFloat(internal_marks) || 0,
        parseFloat(external_marks) || 0,
        calc.total_marks,
        calc.percentage,
        calc.grade,
        calc.result_status
      ]
    );

    res.json({
      message: 'Marks updated successfully.',
      calculation: calc
    });
  } catch (error) {
    console.error('Error updating marks:', error);
    res.status(500).json({ message: 'Failed to record marks.' });
  }
});

module.exports = router;

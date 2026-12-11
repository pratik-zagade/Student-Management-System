const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/assignments
router.get('/', verifyToken, async (req, res) => {
  try {
    const { dept_id, subject_id, student_id } = req.query;

    let conditions = ['1=1'];
    let params = [];

    if (dept_id) {
      conditions.push('a.dept_id = ?');
      params.push(dept_id);
    }
    if (subject_id) {
      conditions.push('a.subject_id = ?');
      params.push(subject_id);
    }

    const assignments = await all(
      `SELECT a.*, 
              d.name as dept_name, 
              sub.name as subject_name, sub.code as subject_code,
              t.full_name as teacher_name
       FROM assignments a
       LEFT JOIN departments d ON a.dept_id = d.id
       LEFT JOIN subjects sub ON a.subject_id = sub.id
       LEFT JOIN teachers t ON a.teacher_id = t.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY a.id DESC`,
      params
    );

    // If student requested, attach submission status for each assignment
    let assignmentsWithStatus = assignments;
    if (student_id || req.user.role === 'student') {
      const stuDbId = student_id || req.user.studentDbId;
      if (stuDbId) {
        const submissions = await all(
          `SELECT assignment_id, status, submission_date FROM student_assignments WHERE student_id = ?`,
          [stuDbId]
        );
        const subMap = {};
        submissions.forEach(s => { subMap[s.assignment_id] = s; });

        assignmentsWithStatus = assignments.map(a => ({
          ...a,
          submission_status: subMap[a.id] ? subMap[a.id].status : 'Pending',
          submission_date: subMap[a.id] ? subMap[a.id].submission_date : null
        }));
      }
    }

    res.json({ assignments: assignmentsWithStatus });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ message: 'Error retrieving assignments.' });
  }
});

// POST /api/assignments (Teacher or Admin)
router.post('/', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { title, description, dept_id, subject_id, deadline, attachment_url } = req.body;

    if (!title || !dept_id || !subject_id || !deadline) {
      return res.status(400).json({ message: 'Title, Department, Subject, and Deadline are required.' });
    }

    // Get teacher id if user is teacher
    let teacher_id = null;
    if (req.user.role === 'teacher') {
      const tch = await get(`SELECT id FROM teachers WHERE user_id = ?`, [req.user.id]);
      if (tch) teacher_id = tch.id;
    }

    const result = await run(
      `INSERT INTO assignments (title, description, dept_id, subject_id, teacher_id, deadline, attachment_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description || '', dept_id, subject_id, teacher_id, deadline, attachment_url || '']
    );

    res.status(201).json({ message: 'Assignment created successfully.', id: result.lastID });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ message: 'Failed to create assignment.' });
  }
});

// POST /api/assignments/:id/submit (Student toggle submission)
router.post('/:id/submit', verifyToken, authorizeRoles('student'), async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const { submission_text } = req.body;
    const studentDbId = req.user.studentDbId;

    if (!studentDbId) {
      return res.status(400).json({ message: 'Student profile not linked to user account.' });
    }

    await run(
      `INSERT INTO student_assignments (assignment_id, student_id, status, submission_date, submission_text)
       VALUES (?, ?, 'Submitted', CURRENT_TIMESTAMP, ?)
       ON CONFLICT(assignment_id, student_id) DO UPDATE SET
         status = 'Submitted',
         submission_date = CURRENT_TIMESTAMP,
         submission_text = excluded.submission_text`,
      [assignmentId, studentDbId, submission_text || 'Completed and submitted online.']
    );

    res.json({ message: 'Assignment submitted successfully.' });
  } catch (error) {
    console.error('Error submitting assignment:', error);
    res.status(500).json({ message: 'Failed to submit assignment.' });
  }
});

module.exports = router;

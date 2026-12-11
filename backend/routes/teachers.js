const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/teachers
router.get('/', verifyToken, async (req, res) => {
  try {
    const teachers = await all(
      `SELECT t.*, d.name as dept_name, d.code as dept_code, u.email as user_email
       FROM teachers t
       LEFT JOIN departments d ON t.dept_id = d.id
       LEFT JOIN users u ON t.user_id = u.id
       ORDER BY t.id DESC`
    );
    res.json({ teachers });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teachers list.' });
  }
});

// POST /api/teachers (Admin only)
router.post('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { teacher_id, full_name, email, password = 'teacher123', phone, dept_id, designation } = req.body;

    if (!teacher_id || !full_name || !email) {
      return res.status(400).json({ message: 'Teacher ID, Full Name, and Email are required.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const userRes = await run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'teacher')`,
      [full_name, email, hash]
    );

    const tchRes = await run(
      `INSERT INTO teachers (user_id, teacher_id, full_name, email, phone, dept_id, designation, joining_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userRes.lastID, teacher_id, full_name, email, phone || '', dept_id || null, designation || 'Assistant Professor', new Date().toISOString().split('T')[0]]
    );

    res.status(201).json({ message: 'Teacher added successfully.', id: tchRes.lastID });
  } catch (error) {
    res.status(500).json({ message: 'Error creating teacher record.' });
  }
});

module.exports = router;

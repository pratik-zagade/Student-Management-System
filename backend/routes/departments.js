const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/departments
router.get('/', verifyToken, async (req, res) => {
  try {
    const departments = await all(`SELECT * FROM departments ORDER BY name ASC`);
    const courses = await all(`SELECT c.*, d.name as dept_name FROM courses c JOIN departments d ON c.dept_id = d.id`);
    const subjects = await all(`SELECT s.*, c.name as course_name, d.name as dept_name FROM subjects s JOIN courses c ON s.course_id = c.id JOIN departments d ON s.dept_id = d.id`);

    res.json({ departments, courses, subjects });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving departments data.' });
  }
});

// POST /api/departments (Admin only)
router.post('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { code, name, head_of_dept } = req.body;
    if (!code || !name) {
      return res.status(400).json({ message: 'Department Code and Name are required.' });
    }
    const result = await run(`INSERT INTO departments (code, name, head_of_dept) VALUES (?, ?, ?)`, [code.toUpperCase(), name, head_of_dept || '']);
    res.status(201).json({ message: 'Department created successfully.', id: result.lastID });
  } catch (error) {
    res.status(500).json({ message: 'Error creating department.' });
  }
});

// POST /api/departments/courses (Admin only)
router.post('/courses', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { dept_id, code, name, duration_years } = req.body;
    if (!dept_id || !code || !name) {
      return res.status(400).json({ message: 'Department ID, Course Code, and Name are required.' });
    }
    const result = await run(`INSERT INTO courses (dept_id, code, name, duration_years) VALUES (?, ?, ?, ?)`, [dept_id, code.toUpperCase(), name, duration_years || 4]);
    res.status(201).json({ message: 'Course created successfully.', id: result.lastID });
  } catch (error) {
    res.status(500).json({ message: 'Error creating course.' });
  }
});

// POST /api/departments/subjects (Admin only)
router.post('/subjects', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { course_id, dept_id, code, name, semester, max_internal = 30, max_external = 70 } = req.body;
    if (!course_id || !dept_id || !code || !name || !semester) {
      return res.status(400).json({ message: 'Course, Department, Subject Code, Name, and Semester are required.' });
    }
    const result = await run(
      `INSERT INTO subjects (course_id, dept_id, code, name, semester, max_internal, max_external) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [course_id, dept_id, code.toUpperCase(), name, parseInt(semester), parseInt(max_internal), parseInt(max_external)]
    );
    res.status(201).json({ message: 'Subject created successfully.', id: result.lastID });
  } catch (error) {
    res.status(500).json({ message: 'Error creating subject.' });
  }
});

module.exports = router;

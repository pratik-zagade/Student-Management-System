const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { get, all } = require('../config/db');
const { verifyToken, JWT_SECRET } = require('../middleware/authMiddleware');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await get(`SELECT * FROM users WHERE LOWER(email) = LOWER(?)`, [email.trim()]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Wrong password.' });
    }

    let extraProfile = {};
    if (user.role === 'student') {
      const student = await get(`SELECT * FROM students WHERE user_id = ?`, [user.id]);
      if (student) {
        extraProfile = { studentDbId: student.id, student_id: student.student_id, dept_id: student.dept_id, course_id: student.course_id };
      }
    } else if (user.role === 'teacher') {
      const teacher = await get(`SELECT * FROM teachers WHERE user_id = ?`, [user.id]);
      if (teacher) {
        extraProfile = { teacherDbId: teacher.id, teacher_id: teacher.teacher_id, dept_id: teacher.dept_id };
      }
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ...extraProfile
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful',
      token,
      user: payload
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during authentication.' });
  }
});

// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await get(`SELECT id, name, email, role, created_at FROM users WHERE id = ?`, [req.user.id]);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    let extra = {};
    if (user.role === 'student') {
      extra.student = await get(`SELECT s.*, d.name as dept_name, c.name as course_name 
                                 FROM students s 
                                 LEFT JOIN departments d ON s.dept_id = d.id 
                                 LEFT JOIN courses c ON s.course_id = c.id 
                                 WHERE s.user_id = ?`, [user.id]);
    } else if (user.role === 'teacher') {
      extra.teacher = await get(`SELECT t.*, d.name as dept_name 
                                 FROM teachers t 
                                 LEFT JOIN departments d ON t.dept_id = d.id 
                                 WHERE t.user_id = ?`, [user.id]);
    }

    res.json({ user: { ...user, ...extra } });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving user profile.' });
  }
});

module.exports = router;

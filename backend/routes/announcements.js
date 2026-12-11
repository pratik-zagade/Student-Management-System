const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/announcements
router.get('/', verifyToken, async (req, res) => {
  try {
    const role = req.user.role;
    let query = `SELECT * FROM announcements WHERE target_role = 'All' OR target_role = ? ORDER BY id DESC`;
    if (role === 'admin') {
      query = `SELECT * FROM announcements ORDER BY id DESC`;
    }
    const announcements = await all(query, role === 'admin' ? [] : [role === 'student' ? 'Student' : 'Teacher']);
    res.json({ announcements });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching announcements.' });
  }
});

// POST /api/announcements (Admin or Teacher)
router.post('/', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const { title, description, priority = 'Medium', target_role = 'All' } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required.' });
    }

    const author_name = req.user.name;

    const result = await run(
      `INSERT INTO announcements (title, description, author_name, priority, target_role) VALUES (?, ?, ?, ?, ?)`,
      [title, description, author_name, priority, target_role]
    );

    res.status(201).json({ message: 'Announcement created successfully.', id: result.lastID });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create announcement.' });
  }
});

// DELETE /api/announcements/:id (Admin only)
router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await run(`DELETE FROM announcements WHERE id = ?`, [req.params.id]);
    res.json({ message: 'Announcement deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete announcement.' });
  }
});

module.exports = router;

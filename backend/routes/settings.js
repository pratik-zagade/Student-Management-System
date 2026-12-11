const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/settings/public - Publicly accessible institution & admin settings
router.get('/public', async (req, res) => {
  try {
    const rows = await all(`SELECT key, value FROM settings`);
    const settingsMap = {};
    rows.forEach(r => {
      settingsMap[r.key] = r.value;
    });

    res.json({
      institution_name: settingsMap['institution_name'] || 'Sandip University Nashik',
      admin_name: settingsMap['admin_name'] || 'Pratik Zagade'
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Error retrieving system settings.' });
  }
});

// PUT /api/settings - Update Settings (Admin only)
router.put('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { institution_name, admin_name } = req.body;

    if (!institution_name || !institution_name.trim()) {
      return res.status(400).json({ message: 'Institution / College Name cannot be empty.' });
    }

    if (!admin_name || !admin_name.trim()) {
      return res.status(400).json({ message: 'Admin Name cannot be empty.' });
    }

    const cleanInstName = institution_name.trim();
    const cleanAdminName = admin_name.trim();

    // 1. Save settings to DB
    await run(`INSERT OR REPLACE INTO settings (key, value) VALUES ('institution_name', ?)`, [cleanInstName]);
    await run(`INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_name', ?)`, [cleanAdminName]);

    // 2. Sync admin user name in users table
    await run(`UPDATE users SET name = ? WHERE role = 'admin'`, [cleanAdminName]);

    res.json({
      message: 'System settings updated successfully!',
      settings: {
        institution_name: cleanInstName,
        admin_name: cleanAdminName
      }
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ message: 'Failed to update system settings.' });
  }
});

module.exports = router;

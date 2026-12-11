const express = require('express');
const router = express.Router();
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/fees
router.get('/', verifyToken, async (req, res) => {
  try {
    const { status, student_id, search = '' } = req.query;

    let conditions = ['1=1'];
    let params = [];

    if (status) {
      conditions.push('f.status = ?');
      params.push(status);
    }

    if (student_id) {
      conditions.push('f.student_id = ?');
      params.push(student_id);
    }

    if (search.trim()) {
      const q = `%${search.trim()}%`;
      conditions.push('(s.full_name LIKE ? OR s.student_id LIKE ? OR d.name LIKE ?)');
      params.push(q, q, q);
    }

    const fees = await all(
      `SELECT f.*, 
              s.student_id as student_code, s.full_name as student_name, s.email as student_email, s.avatar_url,
              d.name as dept_name, c.name as course_name
       FROM fees f
       JOIN students s ON f.student_id = s.id
       LEFT JOIN departments d ON s.dept_id = d.id
       LEFT JOIN courses c ON s.course_id = c.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY f.pending_amount DESC`,
      params
    );

    // Calculate totals for dashboard widget
    const stats = await get(
      `SELECT 
         SUM(total_fee) as total_collectible,
         SUM(paid_amount) as total_collected,
         SUM(pending_amount) as total_pending,
         SUM(CASE WHEN status = 'Paid' THEN 1 ELSE 0 END) as count_paid,
         SUM(CASE WHEN status = 'Pending' OR status = 'Partially Paid' THEN 1 ELSE 0 END) as count_pending
       FROM fees`
    );

    res.json({
      fees,
      summary: {
        totalCollectible: stats ? (stats.total_collectible || 0) : 0,
        totalCollected: stats ? (stats.total_collected || 0) : 0,
        totalPending: stats ? (stats.total_pending || 0) : 0,
        countPaid: stats ? (stats.count_paid || 0) : 0,
        countPending: stats ? (stats.count_pending || 0) : 0
      }
    });
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({ message: 'Error retrieving fee records.' });
  }
});

// POST /api/fees/pay - Record payment (Admin only)
router.post('/pay', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { fee_id, amount } = req.body;
    const payAmount = parseFloat(amount);

    if (!fee_id || isNaN(payAmount) || payAmount <= 0) {
      return res.status(400).json({ message: 'Valid Fee ID and payment amount are required.' });
    }

    const fee = await get(`SELECT * FROM fees WHERE id = ?`, [fee_id]);
    if (!fee) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const newPaid = fee.paid_amount + payAmount;
    const newPending = Math.max(0, fee.total_fee - newPaid);
    let newStatus = 'Pending';
    if (newPending === 0) {
      newStatus = 'Paid';
    } else if (newPaid > 0) {
      newStatus = 'Partially Paid';
    }

    const todayDate = new Date().toISOString().split('T')[0];

    await run(
      `UPDATE fees SET 
         paid_amount = ?,
         pending_amount = ?,
         status = ?,
         last_payment_date = ?
       WHERE id = ?`,
      [newPaid, newPending, newStatus, todayDate, fee_id]
    );

    res.json({
      message: 'Payment recorded successfully.',
      fee: {
        paid_amount: newPaid,
        pending_amount: newPending,
        status: newStatus,
        last_payment_date: todayDate
      }
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({ message: 'Failed to record fee payment.' });
  }
});

module.exports = router;

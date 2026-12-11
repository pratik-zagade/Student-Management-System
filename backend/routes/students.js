const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { run, get, all } = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// GET /api/students - List students with search, filter, sort & pagination
router.get('/', verifyToken, async (req, res) => {
  try {
    const {
      search = '',
      dept_id,
      course_id,
      year,
      semester,
      status = '',
      sortBy = 'id',
      sortOrder = 'DESC',
      page = 1,
      limit = 10
    } = req.query;

    let conditions = ['1=1'];
    let params = [];

    if (search.trim()) {
      const q = `%${search.trim()}%`;
      conditions.push(`(s.full_name LIKE ? OR s.student_id LIKE ? OR s.email LIKE ? OR s.phone LIKE ? OR d.name LIKE ? OR c.name LIKE ?)`);
      params.push(q, q, q, q, q, q);
    }

    if (dept_id) {
      conditions.push('s.dept_id = ?');
      params.push(dept_id);
    }

    if (course_id) {
      conditions.push('s.course_id = ?');
      params.push(course_id);
    }

    if (year) {
      conditions.push('s.year = ?');
      params.push(year);
    }

    if (semester) {
      conditions.push('s.semester = ?');
      params.push(semester);
    }

    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    const whereClause = conditions.join(' AND ');

    // Count total
    const countRow = await get(
      `SELECT COUNT(*) as total 
       FROM students s 
       LEFT JOIN departments d ON s.dept_id = d.id 
       LEFT JOIN courses c ON s.course_id = c.id 
       WHERE ${whereClause}`,
      params
    );

    const total = countRow.total;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const validSortFields = ['id', 'student_id', 'full_name', 'year', 'semester', 'admission_date'];
    const safeSortBy = validSortFields.includes(sortBy) ? `s.${sortBy}` : 's.id';
    const safeSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const query = `
      SELECT s.*, 
             d.name as dept_name, d.code as dept_code,
             c.name as course_name, c.code as course_code,
             f.status as fee_status, f.pending_amount as fee_pending
      FROM students s
      LEFT JOIN departments d ON s.dept_id = d.id
      LEFT JOIN courses c ON s.course_id = c.id
      LEFT JOIN fees f ON f.student_id = s.id
      WHERE ${whereClause}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT ? OFFSET ?
    `;

    const students = await all(query, [...params, parseInt(limit), offset]);

    res.json({
      students,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Error retrieving students.' });
  }
});

// GET /api/students/:id - Comprehensive Student Profile
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const student = await get(
      `SELECT s.*, 
              d.name as dept_name, d.code as dept_code,
              c.name as course_name, c.code as course_code,
              u.email as user_email
       FROM students s
       LEFT JOIN departments d ON s.dept_id = d.id
       LEFT JOIN courses c ON s.course_id = c.id
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.id = ? OR s.student_id = ?`,
      [req.params.id, req.params.id]
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    // Attendance stats
    const attendanceStats = await get(
      `SELECT 
         COUNT(*) as total_classes,
         SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_count,
         SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent_count
       FROM attendance WHERE student_id = ?`,
      [student.id]
    );

    const totalClasses = attendanceStats ? attendanceStats.total_classes : 0;
    const presentClasses = attendanceStats ? (attendanceStats.present_count || 0) : 0;
    const absentClasses = attendanceStats ? (attendanceStats.absent_count || 0) : 0;
    const attendancePercentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(1) : 0;

    // Marks/Grades card
    const studentMarks = await all(
      `SELECT m.*, sub.name as subject_name, sub.code as subject_code, sub.semester
       FROM marks m
       JOIN subjects sub ON m.subject_id = sub.id
       WHERE m.student_id = ?`,
      [student.id]
    );

    // Calculate overall GPA/CGPA
    let totalMarksObtained = 0;
    let totalMaxMarks = studentMarks.length * 100;
    let passCount = 0;
    studentMarks.forEach(m => {
      totalMarksObtained += m.total_marks;
      if (m.result_status === 'Pass') passCount++;
    });

    const overallPercentage = totalMaxMarks > 0 ? ((totalMarksObtained / totalMaxMarks) * 100).toFixed(1) : 0;
    const cgpa = (overallPercentage / 10).toFixed(2);
    const overallResult = studentMarks.length > 0 && passCount === studentMarks.length ? 'Pass' : 'Pending/Fail';

    // Fee record
    const feeRecord = await get(`SELECT * FROM fees WHERE student_id = ?`, [student.id]);

    res.json({
      student,
      attendance: {
        totalClasses,
        presentClasses,
        absentClasses,
        percentage: parseFloat(attendancePercentage)
      },
      marks: {
        records: studentMarks,
        totalMarksObtained,
        totalMaxMarks,
        overallPercentage: parseFloat(overallPercentage),
        cgpa: parseFloat(cgpa),
        overallResult
      },
      fee: feeRecord || null
    });
  } catch (error) {
    console.error('Error getting student profile:', error);
    res.status(500).json({ message: 'Error retrieving student profile.' });
  }
});

// POST /api/students - Add New Student (Admin only)
router.post('/', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const {
      student_id,
      full_name,
      email,
      password = 'student123',
      gender = 'Male',
      dob,
      phone,
      address,
      dept_id,
      course_id,
      year = 1,
      semester = 1,
      admission_date,
      parent_name,
      parent_phone,
      blood_group = 'O+',
      total_fee = 95000
    } = req.body;

    if (!student_id || !full_name || !email) {
      return res.status(400).json({ message: 'Student ID, Full Name, and Email are required.' });
    }

    // Check duplicate student_id or email
    const existing = await get(`SELECT id FROM students WHERE student_id = ? OR email = ?`, [student_id, email]);
    if (existing) {
      return res.status(400).json({ message: 'Student ID or Email already exists in the system.' });
    }

    // Create user login record
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const userRes = await run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'student')`,
      [full_name, email, hash]
    );

    const avatarUrl = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`;

    const stuRes = await run(
      `INSERT INTO students (user_id, student_id, full_name, avatar_url, dob, gender, email, phone, address, dept_id, course_id, year, semester, admission_date, parent_name, parent_phone, blood_group, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')`,
      [
        userRes.lastID,
        student_id,
        full_name,
        avatarUrl,
        dob || '2004-01-01',
        gender,
        email,
        phone || '',
        address || '',
        dept_id || null,
        course_id || null,
        parseInt(year),
        parseInt(semester),
        admission_date || new Date().toISOString().split('T')[0],
        parent_name || '',
        parent_phone || '',
        blood_group
      ]
    );

    const newStudentId = stuRes.lastID;

    // Create Fee Record
    await run(
      `INSERT INTO fees (student_id, academic_year, total_fee, paid_amount, pending_amount, status, due_date)
       VALUES (?, '2024-2025', ?, 0, ?, 'Pending', '2024-10-15')`,
      [newStudentId, total_fee, total_fee]
    );

    res.status(201).json({
      message: 'Student created successfully.',
      id: newStudentId,
      student_id
    });
  } catch (error) {
    console.error('Error adding student:', error);
    res.status(500).json({ message: 'Failed to create student record.' });
  }
});

// PUT /api/students/:id - Update Student (Admin or Teacher)
router.put('/:id', verifyToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const studentDbId = req.params.id;
    const {
      full_name,
      email,
      phone,
      address,
      dept_id,
      course_id,
      year,
      semester,
      parent_name,
      parent_phone,
      blood_group,
      status
    } = req.body;

    const student = await get(`SELECT * FROM students WHERE id = ?`, [studentDbId]);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found.' });
    }

    await run(
      `UPDATE students SET 
         full_name = COALESCE(?, full_name),
         email = COALESCE(?, email),
         phone = COALESCE(?, phone),
         address = COALESCE(?, address),
         dept_id = COALESCE(?, dept_id),
         course_id = COALESCE(?, course_id),
         year = COALESCE(?, year),
         semester = COALESCE(?, semester),
         parent_name = COALESCE(?, parent_name),
         parent_phone = COALESCE(?, parent_phone),
         blood_group = COALESCE(?, blood_group),
         status = COALESCE(?, status)
       WHERE id = ?`,
      [
        full_name,
        email,
        phone,
        address,
        dept_id,
        course_id,
        year,
        semester,
        parent_name,
        parent_phone,
        blood_group,
        status,
        studentDbId
      ]
    );

    // Also update user record if name/email changed
    if (full_name || email) {
      await run(
        `UPDATE users SET 
           name = COALESCE(?, name),
           email = COALESCE(?, email)
         WHERE id = ?`,
        [full_name, email, student.user_id]
      );
    }

    res.json({ message: 'Student updated successfully.' });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ message: 'Failed to update student.' });
  }
});

// DELETE /api/students/:id - Delete Student (Admin only)
router.delete('/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const studentDbId = req.params.id;
    const student = await get(`SELECT user_id FROM students WHERE id = ?`, [studentDbId]);
    if (!student) {
      return res.status(404).json({ message: 'Student record not found.' });
    }

    // Delete user (cascade will remove student, attendance, marks, fees)
    await run(`DELETE FROM users WHERE id = ?`, [student.user_id]);
    await run(`DELETE FROM students WHERE id = ?`, [studentDbId]);

    res.json({ message: 'Student deleted successfully.' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: 'Failed to delete student.' });
  }
});

module.exports = router;

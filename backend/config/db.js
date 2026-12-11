const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, '../sms.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Helper function to wrap db.run in Promise
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

// Helper function to wrap db.get in Promise
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Helper function to wrap db.all in Promise
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initDB() {
  try {
    const schemaPath = path.resolve(__dirname, '../db/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema statements split by semicolon
    const statements = schemaSql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await run(stmt);
    }
    console.log('Database tables initialized.');

    // Ensure settings table has default values
    await run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('institution_name', 'Sandip University Nashik')`);
    await run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('admin_name', 'Pratik Zagade')`);

    // Ensure admin user name matches settings
    const adminSetting = await get(`SELECT value FROM settings WHERE key = 'admin_name'`);
    if (adminSetting && adminSetting.value) {
      await run(`UPDATE users SET name = ? WHERE role = 'admin'`, [adminSetting.value]);
    }

    // Check if initial full seeding is needed
    const userCountRow = await get('SELECT COUNT(*) as count FROM users');
    if (userCountRow.count === 0) {
      console.log('Seeding initial database content...');
      await seedDatabase();
      console.log('Database seeding complete!');
    }
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

async function seedDatabase() {
  const salt = await bcrypt.genSalt(10);
  const defaultPasswordHash = await bcrypt.hash('student123', salt);
  const adminPasswordHash = await bcrypt.hash('admin123', salt);
  const teacherPasswordHash = await bcrypt.hash('teacher123', salt);

  // 1. Admin User
  await run(
    `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
    ['Pratik Zagade', 'admin@college.edu', adminPasswordHash, 'admin']
  );

  // 2. Departments
  const depts = [
    { code: 'CS', name: 'Computer Science & Engineering', hod: 'Dr. Suresh Varma' },
    { code: 'AIML', name: 'Artificial Intelligence & Machine Learning', hod: 'Dr. Priya Nair' },
    { code: 'ECE', name: 'Electronics & Communication Engineering', hod: 'Dr. K. Raman' },
    { code: 'IT', name: 'Information Technology', hod: 'Dr. Ananya Sen' }
  ];

  for (const d of depts) {
    await run(`INSERT INTO departments (code, name, head_of_dept) VALUES (?, ?, ?)`, [d.code, d.name, d.hod]);
  }

  // 3. Courses
  const courses = [
    { dept_code: 'CS', code: 'BTECH-CS', name: 'B.Tech Computer Science & Engg', duration: 4 },
    { dept_code: 'CS', code: 'BCA', name: 'Bachelor of Computer Applications', duration: 3 },
    { dept_code: 'AIML', code: 'BTECH-AIML', name: 'B.Tech AI & Machine Learning', duration: 4 },
    { dept_code: 'ECE', code: 'BTECH-ECE', name: 'B.Tech Electronics & Communication', duration: 4 },
    { dept_code: 'IT', code: 'BTECH-IT', name: 'B.Tech Information Technology', duration: 4 },
    { dept_code: 'CS', code: 'MTECH-CS', name: 'M.Tech Computer Science', duration: 2 }
  ];

  for (const c of courses) {
    const dept = await get(`SELECT id FROM departments WHERE code = ?`, [c.dept_code]);
    await run(
      `INSERT INTO courses (dept_id, code, name, duration_years) VALUES (?, ?, ?, ?)`,
      [dept.id, c.code, c.name, c.duration]
    );
  }

  // 4. Subjects
  const subjectsData = [
    { course_code: 'BTECH-CS', dept_code: 'CS', code: 'CS501', name: 'Data Structures & Algorithms', sem: 5 },
    { course_code: 'BTECH-CS', dept_code: 'CS', code: 'CS502', name: 'Operating Systems', sem: 5 },
    { course_code: 'BTECH-CS', dept_code: 'CS', code: 'CS503', name: 'Database Management Systems', sem: 5 },
    { course_code: 'BTECH-CS', dept_code: 'CS', code: 'CS504', name: 'Computer Networks', sem: 5 },

    { course_code: 'BTECH-AIML', dept_code: 'AIML', code: 'AI301', name: 'Machine Learning Fundamentals', sem: 3 },
    { course_code: 'BTECH-AIML', dept_code: 'AIML', code: 'AI302', name: 'Deep Learning & Neural Networks', sem: 3 },
    { course_code: 'BTECH-AIML', dept_code: 'AIML', code: 'AI303', name: 'Python for Data Science', sem: 3 },

    { course_code: 'BTECH-ECE', dept_code: 'ECE', code: 'EC701', name: 'Digital Signal Processing', sem: 7 },
    { course_code: 'BTECH-ECE', dept_code: 'ECE', code: 'EC702', name: 'VLSI Design & Embedded Systems', sem: 7 },

    { course_code: 'BTECH-IT', dept_code: 'IT', code: 'IT501', name: 'Web Development & Frameworks', sem: 5 },
    { course_code: 'BTECH-IT', dept_code: 'IT', code: 'IT502', name: 'Cloud Computing & DevOps', sem: 5 },

    { course_code: 'BCA', dept_code: 'CS', code: 'BCA101', name: 'Programming in C', sem: 1 },
    { course_code: 'BCA', dept_code: 'CS', code: 'BCA102', name: 'Computer Organization', sem: 1 }
  ];

  for (const s of subjectsData) {
    const course = await get(`SELECT id FROM courses WHERE code = ?`, [s.course_code]);
    const dept = await get(`SELECT id FROM departments WHERE code = ?`, [s.dept_code]);
    await run(
      `INSERT INTO subjects (course_id, dept_id, code, name, semester) VALUES (?, ?, ?, ?, ?)`,
      [course.id, dept.id, s.code, s.name, s.sem]
    );
  }

  // 5. Teachers
  const teachersList = [
    { name: 'Dr. Suresh Varma', email: 'teacher.sharma@college.edu', tid: 'TCH101', dept_code: 'CS', desig: 'Professor & Head', phone: '+91 98765 43210' },
    { name: 'Dr. Priya Nair', email: 'teacher.nair@college.edu', tid: 'TCH102', dept_code: 'AIML', desig: 'Associate Professor', phone: '+91 98765 43211' },
    { name: 'Prof. Rajesh Gupta', email: 'teacher.gupta@college.edu', tid: 'TCH103', dept_code: 'ECE', desig: 'Assistant Professor', phone: '+91 98765 43212' },
    { name: 'Prof. Sunita Rao', email: 'teacher.rao@college.edu', tid: 'TCH104', dept_code: 'IT', desig: 'Assistant Professor', phone: '+91 98765 43213' },
    { name: 'Prof. Vikramaditya Singh', email: 'teacher.singh@college.edu', tid: 'TCH105', dept_code: 'CS', desig: 'Assistant Professor', phone: '+91 98765 43214' }
  ];

  for (const t of teachersList) {
    const res = await run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      [t.name, t.email, teacherPasswordHash, 'teacher']
    );
    const userId = res.lastID;
    const dept = await get(`SELECT id FROM departments WHERE code = ?`, [t.dept_code]);

    await run(
      `INSERT INTO teachers (user_id, teacher_id, full_name, email, phone, dept_id, designation, joining_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, t.tid, t.name, t.email, t.phone, dept.id, t.desig, '2020-08-15']
    );
  }

  // 6. Students
  const rawStudents = [
    { sid: 'STU2024001', name: 'Aarav Verma', email: 'student.verma@college.edu', gender: 'Male', dept: 'CS', course: 'BTECH-CS', yr: 3, sem: 5, bg: 'O+', parent: 'Ramesh Verma', parent_phone: '+91 98111 22334' },
    { sid: 'STU2024002', name: 'Ananya Iyer', email: 'ananya.iyer@college.edu', gender: 'Female', dept: 'CS', course: 'BTECH-CS', yr: 3, sem: 5, bg: 'A+', parent: 'Subramanian Iyer', parent_phone: '+91 98222 33445' },
    { sid: 'STU2024003', name: 'Rohan Kulkarni', email: 'rohan.k@college.edu', gender: 'Male', dept: 'AIML', course: 'BTECH-AIML', yr: 2, sem: 3, bg: 'B+', parent: 'Sanjay Kulkarni', parent_phone: '+91 98333 44556' },
    { sid: 'STU2024004', name: 'Diya Patel', email: 'diya.patel@college.edu', gender: 'Female', dept: 'AIML', course: 'BTECH-AIML', yr: 2, sem: 3, bg: 'AB+', parent: 'Jignesh Patel', parent_phone: '+91 98444 55667' },
    { sid: 'STU2024005', name: 'Aditya Reddy', email: 'aditya.reddy@college.edu', gender: 'Male', dept: 'ECE', course: 'BTECH-ECE', yr: 4, sem: 7, bg: 'O-', parent: 'Venkatesh Reddy', parent_phone: '+91 98555 66778' },
    { sid: 'STU2024006', name: 'Sneha Mukherjee', email: 'sneha.m@college.edu', gender: 'Female', dept: 'IT', course: 'BTECH-IT', yr: 3, sem: 5, bg: 'A-', parent: 'Debashis Mukherjee', parent_phone: '+91 98666 77889' },
    { sid: 'STU2024007', name: 'Kabir Mehta', email: 'kabir.mehta@college.edu', gender: 'Male', dept: 'CS', course: 'BCA', yr: 1, sem: 1, bg: 'B-', parent: 'Amit Mehta', parent_phone: '+91 98777 88990' },
    { sid: 'STU2024008', name: 'Riya Sharma', email: 'riya.sharma@college.edu', gender: 'Female', dept: 'CS', course: 'BTECH-CS', yr: 2, sem: 3, bg: 'O+', parent: 'Alok Sharma', parent_phone: '+91 98888 99001' },
    { sid: 'STU2024009', name: 'Arjun Deshmukh', email: 'arjun.d@college.edu', gender: 'Male', dept: 'AIML', course: 'BTECH-AIML', yr: 3, sem: 5, bg: 'A+', parent: 'Pradeep Deshmukh', parent_phone: '+91 98999 00112' },
    { sid: 'STU2024010', name: 'Kavya Joshi', email: 'kavya.joshi@college.edu', gender: 'Female', dept: 'ECE', course: 'BTECH-ECE', yr: 2, sem: 3, bg: 'B+', parent: 'Milind Joshi', parent_phone: '+91 97111 22334' },
    { sid: 'STU2024011', name: 'Siddharth Malhotra', email: 'siddharth.m@college.edu', gender: 'Male', dept: 'IT', course: 'BTECH-IT', yr: 1, sem: 1, bg: 'O+', parent: 'Sunil Malhotra', parent_phone: '+91 97222 33445' },
    { sid: 'STU2024012', name: 'Ishita Banerjee', email: 'ishita.b@college.edu', gender: 'Female', dept: 'CS', course: 'BTECH-CS', yr: 4, sem: 7, bg: 'AB-', parent: 'Sourav Banerjee', parent_phone: '+91 97333 44556' },
    { sid: 'STU2024013', name: 'Varun Chopra', email: 'varun.chopra@college.edu', gender: 'Male', dept: 'CS', course: 'BCA', yr: 2, sem: 3, bg: 'A+', parent: 'Rajeev Chopra', parent_phone: '+91 97444 55667' },
    { sid: 'STU2024014', name: 'Pooja Hegde', email: 'pooja.hegde@college.edu', gender: 'Female', dept: 'AIML', course: 'BTECH-AIML', yr: 1, sem: 1, bg: 'O+', parent: 'Ganesh Hegde', parent_phone: '+91 97555 66778' },
    { sid: 'STU2024015', name: 'Rahul Bose', email: 'rahul.bose@college.edu', gender: 'Male', dept: 'ECE', course: 'BTECH-ECE', yr: 3, sem: 5, bg: 'B+', parent: 'Subhash Bose', parent_phone: '+91 97666 77889' },
    { sid: 'STU2024016', name: 'Tanvi Agarwal', email: 'tanvi.a@college.edu', gender: 'Female', dept: 'IT', course: 'BTECH-IT', yr: 2, sem: 3, bg: 'O-', parent: 'Pawan Agarwal', parent_phone: '+91 97777 88990' },
    { sid: 'STU2024017', name: 'Devansh Roy', email: 'devansh.roy@college.edu', gender: 'Male', dept: 'CS', course: 'BTECH-CS', yr: 1, sem: 1, bg: 'A+', parent: 'Tapan Roy', parent_phone: '+91 97888 99001' },
    { sid: 'STU2024018', name: 'Meera Pillai', email: 'meera.pillai@college.edu', gender: 'Female', dept: 'CS', course: 'MTECH-CS', yr: 1, sem: 1, bg: 'B+', parent: 'Rajan Pillai', parent_phone: '+91 97999 00112' },
    { sid: 'STU2024019', name: 'Yashwardhan Rathore', email: 'yash.rathore@college.edu', gender: 'Male', dept: 'AIML', course: 'BTECH-AIML', yr: 4, sem: 7, bg: 'O+', parent: 'Mahendra Rathore', parent_phone: '+91 96111 22334' },
    { sid: 'STU2024020', name: 'Krutika Saxena', email: 'krutika.s@college.edu', gender: 'Female', dept: 'ECE', course: 'BTECH-ECE', yr: 1, sem: 1, bg: 'A+', parent: 'Anil Saxena', parent_phone: '+91 96222 33445' },
    { sid: 'STU2024021', name: 'Vivek Nambiar', email: 'vivek.n@college.edu', gender: 'Male', dept: 'CS', course: 'BTECH-CS', yr: 3, sem: 5, bg: 'AB+', parent: 'Unnikrishnan Nambiar', parent_phone: '+91 96333 44556' }
  ];

  for (const s of rawStudents) {
    const res = await run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      [s.name, s.email, defaultPasswordHash, 'student']
    );
    const userId = res.lastID;
    const dept = await get(`SELECT id FROM departments WHERE code = ?`, [s.dept]);
    const course = await get(`SELECT id FROM courses WHERE code = ?`, [s.course]);

    const avatarUrl = `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 50000)}?w=150&auto=format&fit=crop&q=80`;

    const stuRes = await run(
      `INSERT INTO students (user_id, student_id, full_name, avatar_url, dob, gender, email, phone, address, dept_id, course_id, year, semester, admission_date, parent_name, parent_phone, blood_group, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        s.sid,
        s.name,
        avatarUrl,
        '2003-05-14',
        s.gender,
        s.email,
        `+91 98${Math.floor(10000000 + Math.random() * 90000000)}`,
        '123 College Road, Campus Town',
        dept.id,
        course.id,
        s.yr,
        s.sem,
        '2022-08-01',
        s.parent,
        s.parent_phone,
        s.bg,
        'Active'
      ]
    );

    const studentDbId = stuRes.lastID;

    // Seed Fee Record
    const totalFee = 95000;
    const isPaid = Math.random() > 0.4;
    const isPartial = !isPaid && Math.random() > 0.5;
    const paidAmount = isPaid ? totalFee : isPartial ? 50000 : 0;
    const pendingAmount = totalFee - paidAmount;
    const feeStatus = isPaid ? 'Paid' : isPartial ? 'Partially Paid' : 'Pending';

    await run(
      `INSERT INTO fees (student_id, academic_year, total_fee, paid_amount, pending_amount, status, due_date, last_payment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [studentDbId, '2024-2025', totalFee, paidAmount, pendingAmount, feeStatus, '2024-10-15', isPaid || isPartial ? '2024-08-10' : null]
    );
  }

  // 7. Seed Marks
  const allStudents = await all(`SELECT s.id, s.full_name, c.code as course_code FROM students s JOIN courses c ON s.course_id = c.id`);
  const allSubjects = await all(`SELECT id, code, max_internal, max_external FROM subjects`);

  for (const stu of allStudents) {
    const matchedSubjects = allSubjects.filter(s => s.code.startsWith(stu.course_code.split('-')[1] || 'CS'));
    const targetSubjs = matchedSubjects.length > 0 ? matchedSubjects : allSubjects.slice(0, 3);

    for (const subj of targetSubjs) {
      const internal = Math.floor(18 + Math.random() * 12);
      const external = Math.floor(35 + Math.random() * 35);
      const total = internal + external;
      const pct = (total / 100) * 100;
      let grade = 'F';
      if (pct >= 90) grade = 'A+';
      else if (pct >= 80) grade = 'A';
      else if (pct >= 70) grade = 'B+';
      else if (pct >= 60) grade = 'B';
      else if (pct >= 50) grade = 'C';
      else if (pct >= 40) grade = 'D';

      const resultStatus = pct >= 40 ? 'Pass' : 'Fail';

      await run(
        `INSERT OR REPLACE INTO marks (student_id, subject_id, internal_marks, external_marks, total_marks, percentage, grade, result_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [stu.id, subj.id, internal, external, total, pct, grade, resultStatus]
      );
    }
  }

  // 8. Seed Attendance
  const cs501 = await get(`SELECT id FROM subjects WHERE code = 'CS501'`);
  const adminUser = await get(`SELECT id FROM users WHERE role = 'admin'`);
  const dates = ['2024-08-01', '2024-08-02', '2024-08-05', '2024-08-06', '2024-08-07', '2024-08-08', '2024-08-09', '2024-08-10'];

  for (const stu of allStudents) {
    for (const d of dates) {
      const status = Math.random() > 0.15 ? 'Present' : 'Absent';
      await run(
        `INSERT OR IGNORE INTO attendance (student_id, subject_id, date, status, marked_by)
         VALUES (?, ?, ?, ?, ?)`,
        [stu.id, cs501 ? cs501.id : 1, d, status, adminUser.id]
      );
    }
  }

  // 9. Seed Assignments
  const csDept = await get(`SELECT id FROM departments WHERE code = 'CS'`);
  const tch1 = await get(`SELECT id FROM teachers LIMIT 1`);
  const sub1 = await get(`SELECT id FROM subjects WHERE code = 'CS501'`);

  await run(
    `INSERT INTO assignments (title, description, dept_id, subject_id, teacher_id, deadline)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      'Assignment 1: Binary Search Tree Implementation',
      'Write a C++ / Java program to construct a BST, perform in-order, pre-order and post-order traversals, and calculate tree height.',
      csDept.id,
      sub1 ? sub1.id : 1,
      tch1 ? tch1.id : 1,
      '2024-08-25'
    ]
  );

  // 10. Seed Announcements
  const notices = [
    {
      title: 'End-Semester Examination Schedule Announced',
      description: 'The end-semester laboratory and written examinations for Semesters 1, 3, 5, and 7 will commence on September 15, 2024.',
      author: 'Office of Controller of Examinations',
      priority: 'High',
      target: 'All'
    },
    {
      title: 'Annual Technical Fest "Innovate 2024" Registration Open',
      description: 'Calling all student innovators! Registrations for Hackathon, Robotics Competition, and Paper Presentations at Innovate 2024 are now live.',
      author: 'Prof. Dr. Suresh Varma',
      priority: 'Medium',
      target: 'Student'
    }
  ];

  for (const n of notices) {
    await run(
      `INSERT INTO announcements (title, description, author_name, priority, target_role) VALUES (?, ?, ?, ?, ?)`,
      [n.title, n.description, n.author, n.priority, n.target]
    );
  }
}

module.exports = {
  db,
  run,
  get,
  all,
  initDB
};

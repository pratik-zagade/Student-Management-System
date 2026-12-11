-- Schema for Student Management System (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'teacher', 'student')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  head_of_dept TEXT
);

CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dept_id INTEGER REFERENCES departments(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  duration_years INTEGER DEFAULT 4
);

CREATE TABLE IF NOT EXISTS subjects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  dept_id INTEGER REFERENCES departments(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  semester INTEGER NOT NULL,
  max_internal INTEGER DEFAULT 30,
  max_external INTEGER DEFAULT 70
);

CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  teacher_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  dept_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  designation TEXT DEFAULT 'Assistant Professor',
  joining_date DATE
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  student_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  dob DATE,
  gender TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  address TEXT,
  dept_id INTEGER REFERENCES departments(id) ON DELETE SET NULL,
  course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL,
  year INTEGER DEFAULT 1,
  semester INTEGER DEFAULT 1,
  admission_date DATE,
  parent_name TEXT,
  parent_phone TEXT,
  blood_group TEXT,
  status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'Inactive', 'Graduated'))
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Present', 'Absent')),
  marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE(student_id, subject_id, date)
);

CREATE TABLE IF NOT EXISTS marks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  internal_marks REAL DEFAULT 0,
  external_marks REAL DEFAULT 0,
  total_marks REAL DEFAULT 0,
  percentage REAL DEFAULT 0,
  grade TEXT,
  result_status TEXT CHECK(result_status IN ('Pass', 'Fail')),
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, subject_id)
);

CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  dept_id INTEGER REFERENCES departments(id) ON DELETE CASCADE,
  subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE CASCADE,
  deadline DATE,
  attachment_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assignment_id INTEGER REFERENCES assignments(id) ON DELETE CASCADE,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Submitted', 'Graded')),
  submission_date DATETIME,
  submission_text TEXT,
  UNIQUE(assignment_id, student_id)
);

CREATE TABLE IF NOT EXISTS fees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  academic_year TEXT DEFAULT '2024-2025',
  total_fee REAL NOT NULL,
  paid_amount REAL DEFAULT 0,
  pending_amount REAL DEFAULT 0,
  status TEXT DEFAULT 'Pending' CHECK(status IN ('Paid', 'Partially Paid', 'Pending')),
  due_date DATE,
  last_payment_date DATE
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  author_name TEXT NOT NULL,
  priority TEXT DEFAULT 'Medium' CHECK(priority IN ('High', 'Medium', 'Low')),
  target_role TEXT DEFAULT 'All' CHECK(target_role IN ('All', 'Student', 'Teacher')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

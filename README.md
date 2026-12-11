# EduSmart - Student Management System (SMS)
> **A Complete, Professional, Full-Stack College Software Project**

[![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Express%20%7C%20SQLite-blue.svg)](#technology-stack)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS%20%2B%20Lucide%20Icons-06B6D4.svg)](#design--uiux)
[![Charts](https://img.shields.io/badge/Analytics-Recharts-purple.svg)](#dashboard--analytics)

**EduSmart Student Management System** is a complete, production-ready web application designed for educational institutions to manage student lifecycle records, academic performance, attendance, fee ledgers, coursework assignments, and administrative circulars. 

---

## 🔑 Demo Credentials (Quick Viva Login)

The system comes pre-seeded with 21 realistic Indian college students, 5 faculty members, 4 departments, attendance registers, grade cards, and fee ledgers.

| Role | Demo Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| 🛡️ **Admin** | `admin@college.edu` | `admin123` | Full access: CRUD Students, Faculty, Fee Collection, System Analytics |
| 👨‍🏫 **Teacher / Faculty** | `teacher.sharma@college.edu` | `teacher123` | Attendance Marking, Gradebook Entry, Post Assignments & Notices |
| 🎓 **Student** | `student.verma@college.edu` | `student123` | Personal Profile, Attendance %, Grade Card (CGPA), Fee Dues, Notices |

---

## ✨ Key Features & Modules

### 1. Role-Based Authentication & Authorization
- **JWT Session Tokens** with password hashing using `bcryptjs`.
- Protected routes based on active role (**Admin**, **Teacher**, **Student**).
- Quick One-Click Demo Fill buttons on the login screen for seamless viva demonstration.

### 2. Modern Interactive Dashboard
- Real-time KPI Metric cards: Total Enrolled Students, Active Teachers, Courses, Departments, Today's Attendance %, Pending Fee Dues.
- **Interactive Recharts Graphs**:
  - Student Distribution by Department (Bar Chart).
  - Overall Academic Grade Distribution (A+ to F).
  - Fee Collection Breakdown (Paid vs Pending Pie Chart).
- Live Campus Notice Board feed with priority tags (**High**, **Medium**, **Low**).

### 3. Student Management Module
- Complete CRUD (Add Student, Edit Info, Delete with confirmation, View Details).
- Multi-attribute search (Name, Student ID, Email, Phone, Department).
- Filters by Department, Academic Year (Year 1-4), and Semester (Sem 1-8).
- Pagination and Sorting controls.
- **Professional Student Profile Page**: Tabbed layout showing Personal Info, Guardian details, Attendance percentage threshold indicator, Grade Card, and Fee Breakdown.

### 4. Attendance Register & Tracking
- Mark daily class attendance by Department, Subject, and Date.
- Interactive **PRESENT** / **ABSENT** toggles with Bulk "Mark All Present" actions.
- Automatic attendance percentage calculation with colored progress bars:
  - 🟢 **≥75%**: Eligible for Exams.
  - 🟡 **60-75%**: Warning threshold.
  - 🔴 **<60%**: Shortage Alert.

### 5. Marks & Grading Engine
- Configurable Internal (out of 30) and External/Exam (out of 70) marks.
- **Automatic Letter Grade Calculation**:
  - `90–100` → **A+**
  - `80–89` → **A**
  - `70–79` → **B+**
  - `60–69` → **B**
  - `50–59` → **C**
  - `40–49` → **D**
  - `Below 40` → **F**
- Automatic Result Status (**Pass** / **Fail**) and CGPA calculation (`CGPA = Overall % / 10`).

### 6. Coursework & Assignment Module
- Teachers publish assignments with title, description, subject code, and deadline dates.
- Students view assignment list, deadline countdowns, and submit solutions online.

### 7. Fee & Billing Ledger
- Annual tuition fee management (Total Fee, Paid Amount, Pending Dues).
- Payment Statuses: `Paid`, `Partially Paid`, `Pending`.
- Modal form for recording fee payment receipts.

### 8. Campus Notice Board
- Priority-tagged announcements (**High**, **Medium**, **Low**).
- Audience targeting (**All**, **Students Only**, **Faculty Only**).

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 (with Vite 5)
- **Styling**: Tailwind CSS (Glassmorphism design system)
- **Icons**: Lucide React Icons
- **Charts**: Recharts
- **HTTP Client**: Axios (with JWT interceptors)
- **Routing**: React Router DOM v6

### Backend
- **Server**: Node.js & Express.js REST API
- **Database**: SQLite3 (`sms.db` with relational schema and auto-seeding)
- **Security**: JSON Web Tokens (JWT) & bcryptjs password encryption
- **Cross-Origin**: CORS enabled

---

## 📁 Directory Structure

```text
c:\Users\VICTUS\OneDrive\Documents\nakul\
├── backend/
│   ├── config/
│   │   └── db.js                 # SQLite database connection & seeder
│   ├── db/
│   │   └── schema.sql            # Relational database table schemas
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification & role authorization
│   ├── routes/
│   │   ├── auth.js               # Login & user session API
│   │   ├── students.js           # Student CRUD, search, profile API
│   │   ├── teachers.js           # Faculty listing & management API
│   │   ├── departments.js        # Department & Course API
│   │   ├── attendance.js         # Class attendance register API
│   │   ├── marks.js              # Gradebook & GPA calculation API
│   │   ├── assignments.js        # Assignment posting & submission API
│   │   ├── fees.js               # Fee ledger & payment API
│   │   ├── announcements.js      # Notice board API
│   │   └── dashboard.js          # Analytics aggregation API
│   ├── package.json
│   └── server.js                 # Express server entry point (Port 5000)
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI components (Navbar, Sidebar, StatCard, Modals)
│   │   ├── context/              # AuthContext for global user state
│   │   ├── pages/                # App pages (Dashboard, Students, Profile, Attendance, Marks, etc.)
│   │   ├── services/             # Axios API client with interceptors
│   │   ├── App.jsx               # Main React router
│   │   ├── main.jsx
│   │   └── index.css             # Tailwind design directives
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js            # Vite configuration with API proxy
└── README.md                     # Project documentation
```

---

## 🚀 How to Run the Application Locally

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Step 1: Start Backend API Server
```bash
cd backend
npm install
node server.js
```
The backend server will launch on `http://localhost:5000` and automatically create and populate `sms.db` with sample data.

### Step 2: Start Frontend Web Application
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```
The React frontend application will launch on `http://localhost:3000`.

---

## 📊 Database Schema (Relational Tables)

1. `users` - Authentication records (`id`, `name`, `email`, `password`, `role`).
2. `departments` - Academic wings (`id`, `code`, `name`, `head_of_dept`).
3. `courses` - Degree programs (`id`, `dept_id`, `code`, `name`, `duration_years`).
4. `subjects` - Course subjects (`id`, `course_id`, `code`, `name`, `semester`, `max_internal`, `max_external`).
5. `teachers` - Faculty profiles (`id`, `user_id`, `teacher_id`, `full_name`, `email`, `dept_id`, `designation`).
6. `students` - Student records (`id`, `user_id`, `student_id`, `full_name`, `email`, `dept_id`, `course_id`, `year`, `semester`, `parent_name`, `status`).
7. `attendance` - Attendance logs (`id`, `student_id`, `subject_id`, `date`, `status`, `marked_by`).
8. `marks` - Academic marks (`id`, `student_id`, `subject_id`, `internal_marks`, `external_marks`, `total_marks`, `percentage`, `grade`, `result_status`).
9. `assignments` - Coursework (`id`, `title`, `description`, `dept_id`, `subject_id`, `teacher_id`, `deadline`).
10. `fees` - Financial ledgers (`id`, `student_id`, `total_fee`, `paid_amount`, `pending_amount`, `status`, `due_date`).
11. `announcements` - Campus circulars (`id`, `title`, `description`, `author_name`, `priority`, `target_role`).

---

## 🎓 Viva Presentation Walkthrough Guide

1. **Demonstrate Login Roles**:
   - Show the One-Click Demo buttons on `/login`.
   - Log in as **Admin** (`admin@college.edu`).
2. **Explore Dashboard Analytics**:
   - Showcase interactive **Recharts graphs** (Department distribution, Grade breakdown, Fee pie chart).
3. **Student Directory & Profile**:
   - Navigate to `/students`. Demonstrate global instant search, department filters, and pagination.
   - Click a student to open their **Detailed Profile** page with tabs for Personal Info, Attendance %, Grade Card (CGPA), and Fee ledger.
4. **Mark Attendance & Enter Marks**:
   - Log in as **Teacher** (`teacher.sharma@college.edu`).
   - Open `/attendance`. Toggle attendance for a student, save, and show percentage update.
   - Open `/marks`. Input internal & external marks, and demonstrate auto-calculation of total, percentage, grade (e.g. `A+`), and `Pass/Fail` status.
5. **Student View**:
   - Log in as **Student** (`student.verma@college.edu`).
   - Show personal profile, attendance eligibility warning bar, grade card, assignment submission button, and fee status.

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Badge from '../components/Badge';
import {
  GraduationCap,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  CalendarCheck,
  IndianRupee,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileText,
  Heart
} from 'lucide-react';

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudentProfile();
  }, [id]);

  const fetchStudentProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/students/${id}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student profile.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        Loading student profile details...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-md mx-auto text-center space-y-4">
        <div className="text-rose-400 font-semibold text-lg">{error || 'Student not found.'}</div>
        <button
          onClick={() => navigate('/students')}
          className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm"
        >
          Back to Students Directory
        </button>
      </div>
    );
  }

  const { student, attendance, marks, fee } = data;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Back Button */}
      <button
        onClick={() => navigate('/students')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Student Roster</span>
      </button>

      {/* Header Profile Card */}
      <div className="glass-card p-6 lg:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 border-2 border-brand-500/40 flex items-center justify-center font-bold text-white text-2xl shadow-xl shadow-brand-600/20 shrink-0">
            {student.full_name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-extrabold text-white font-sans">{student.full_name}</h1>
              <Badge variant={student.status === 'Active' ? 'success' : 'default'}>{student.status}</Badge>
              <Badge variant="purple">{student.blood_group || 'O+'}</Badge>
            </div>
            <p className="text-sm font-mono text-brand-400 font-semibold mt-1">
              Roll ID: {student.student_id}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {student.dept_name} • {student.course_name} • Year {student.year} (Sem {student.semester})
            </p>
          </div>
        </div>

        {/* Attendance & CGPA Quick Pills */}
        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
          <div className="text-center px-4">
            <div className="text-2xl font-extrabold text-emerald-400">{attendance.percentage}%</div>
            <div className="text-xs text-slate-400">Attendance</div>
          </div>
          <div className="text-center px-4 border-l border-slate-800">
            <div className="text-2xl font-extrabold text-amber-400">{marks.cgpa}</div>
            <div className="text-xs text-slate-400">CGPA</div>
          </div>
        </div>
      </div>

      {/* Profile Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'overview'
              ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Personal Info</span>
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'attendance'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Attendance ({attendance.percentage}%)</span>
        </button>

        <button
          onClick={() => setActiveTab('marks')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'marks'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Grade Card (CGPA: {marks.cgpa})</span>
        </button>

        <button
          onClick={() => setActiveTab('fees')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'fees'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>Fee Status ({fee ? fee.status : 'Pending'})</span>
        </button>
      </div>

      {/* Tab Content 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-400" />
              <span>Personal Information</span>
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Date of Birth</span>
                <span className="text-slate-200 font-semibold">{student.dob || '14 May 2003'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Gender</span>
                <span className="text-slate-200 font-semibold">{student.gender || 'Male'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Email Address</span>
                <span className="text-slate-200 font-semibold">{student.email}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Phone Number</span>
                <span className="text-slate-200 font-semibold">{student.phone || '+91 98765 43210'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Residential Address</span>
                <span className="text-slate-200 font-semibold">{student.address || 'Campus Residency, College Road'}</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100 border-b border-slate-800 pb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              <span>Academic & Guardian Information</span>
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Parent/Guardian</span>
                <span className="text-slate-200 font-semibold">{student.parent_name || 'Ramesh Verma'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Parent Contact</span>
                <span className="text-slate-200 font-semibold">{student.parent_phone || '+91 98111 22334'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Admission Date</span>
                <span className="text-slate-200 font-semibold">{student.admission_date || '01 Aug 2022'}</span>
              </div>
              <div>
                <span className="text-slate-500 uppercase tracking-wider block font-medium">Blood Group</span>
                <span className="text-slate-200 font-semibold">{student.blood_group || 'O+'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Attendance */}
      {activeTab === 'attendance' && (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-2xl font-extrabold text-white">{attendance.totalClasses}</div>
              <div className="text-xs text-slate-400">Total Classes Held</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="text-2xl font-extrabold text-emerald-400">{attendance.presentClasses}</div>
              <div className="text-xs text-emerald-400/80">Classes Attended</div>
            </div>
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
              <div className="text-2xl font-extrabold text-rose-400">{attendance.absentClasses}</div>
              <div className="text-xs text-rose-400/80">Classes Missed</div>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
              <div className="text-2xl font-extrabold text-indigo-400">{attendance.percentage}%</div>
              <div className="text-xs text-indigo-400/80">Attendance Percentage</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300 mb-2">
              <span>Attendance Threshold Progress</span>
              <span className={attendance.percentage >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                {attendance.percentage >= 75 ? 'Eligible for Exams (≥75%)' : 'Shortage Warning (<75%)'}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-500 ${
                  attendance.percentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, attendance.percentage)}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 3: Marks & Grade Card */}
      {activeTab === 'marks' && (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-800 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-bold text-slate-100 text-lg">Academic Grade Card / Marksheet</h3>
              <p className="text-xs text-slate-400">Internal (30) + External (70) = Total Marks (100)</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-xs text-slate-400 block">Overall CGPA</span>
                <span className="text-xl font-extrabold text-amber-400 font-mono">{marks.cgpa} / 10.0</span>
              </div>
              <Badge variant={marks.overallResult === 'Pass' ? 'success' : 'danger'}>
                {marks.overallResult}
              </Badge>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Subject Code & Title</th>
                  <th className="px-6 py-4">Internal (30)</th>
                  <th className="px-6 py-4">External (70)</th>
                  <th className="px-6 py-4">Total (100)</th>
                  <th className="px-6 py-4">Grade</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {marks.records && marks.records.length > 0 ? (
                  marks.records.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-800/40">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-100">{rec.subject_name}</div>
                        <div className="text-xs font-mono text-brand-400">{rec.subject_code}</div>
                      </td>
                      <td className="px-6 py-4 font-mono">{rec.internal_marks}</td>
                      <td className="px-6 py-4 font-mono">{rec.external_marks}</td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-100">{rec.total_marks}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold font-mono text-xs">
                          {rec.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={rec.result_status === 'Pass' ? 'success' : 'danger'}>
                          {rec.result_status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                      No grade card records found for this student.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 4: Fees */}
      {activeTab === 'fees' && (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-slate-100 text-lg">Semester Fee Structure</h3>
              <p className="text-xs text-slate-400">Academic Year 2024-2025</p>
            </div>
            <Badge variant={fee?.status === 'Paid' ? 'success' : fee?.status === 'Partially Paid' ? 'warning' : 'danger'}>
              {fee?.status || 'Pending'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase tracking-wider">Total Fee</div>
              <div className="text-2xl font-extrabold text-white mt-1">₹{fee?.total_fee?.toLocaleString('en-IN') || '95,000'}</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="text-xs text-emerald-400 uppercase tracking-wider">Paid Amount</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">₹{fee?.paid_amount?.toLocaleString('en-IN') || '0'}</div>
            </div>
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
              <div className="text-xs text-rose-400 uppercase tracking-wider">Pending Due</div>
              <div className="text-2xl font-extrabold text-rose-400 mt-1">₹{fee?.pending_amount?.toLocaleString('en-IN') || '95,000'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDetail;

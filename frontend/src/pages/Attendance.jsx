import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import { CalendarCheck, Check, X, Save, Calendar as CalendarIcon, BookOpen, Users, CheckCircle2, AlertCircle } from 'lucide-react';

const Attendance = () => {
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [deptId, setDeptId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchAttendanceRoster();
  }, [deptId, courseId, subjectId, date]);

  const fetchMetadata = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.departments || []);
      setCourses(res.data.courses || []);
      setSubjects(res.data.subjects || []);

      if (res.data.departments.length > 0) setDeptId(res.data.departments[0].id);
      if (res.data.subjects.length > 0) setSubjectId(res.data.subjects[0].id);
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
  };

  const fetchAttendanceRoster = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        dept_id: deptId,
        course_id: courseId,
        subject_id: subjectId,
        date
      });
      const res = await api.get(`/attendance?${params.toString()}`);
      setStudents(res.data.students || []);

      // Initialize local state for marking
      const initialMap = {};
      (res.data.students || []).forEach(stu => {
        initialMap[stu.id] = stu.current_status || 'Present';
      });
      setAttendanceRecords(initialMap);
    } catch (err) {
      console.error('Error fetching attendance roster:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = (studentId) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach(stu => {
      updated[stu.id] = status;
    });
    setAttendanceRecords(updated);
  };

  const handleSaveAttendance = async () => {
    if (!subjectId) {
      alert('Please select a subject to mark attendance.');
      return;
    }
    setSaving(true);
    setSuccessMsg('');
    try {
      const records = Object.keys(attendanceRecords).map(stuId => ({
        student_id: parseInt(stuId),
        status: attendanceRecords[stuId]
      }));

      await api.post('/attendance', {
        subject_id: parseInt(subjectId),
        date,
        records
      });

      setSuccessMsg(`Attendance saved successfully for ${records.length} students on ${date}!`);
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchAttendanceRoster();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <CalendarCheck className="w-7 h-7 text-emerald-400" />
            <span>Class Attendance Register</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track daily class attendance, update logs, and auto-calculate attendance percentages.
          </p>
        </div>

        {(user?.role === 'teacher' || user?.role === 'admin') && (
          <button
            onClick={handleSaveAttendance}
            disabled={saving || loading || students.length === 0}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Attendance Register'}</span>
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Selector Filters Bar */}
      <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
            <select
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-emerald-500"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Quick Mark All Controls */}
          {(user?.role === 'teacher' || user?.role === 'admin') && (
            <div className="flex flex-col justify-end gap-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Bulk Attendance</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleMarkAll('Present')}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold transition-colors"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => handleMarkAll('Absent')}
                  className="flex-1 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold transition-colors"
                >
                  Mark All Absent
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Roster Table */}
      <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Student ID</th>
                <th className="px-6 py-4">Total Classes</th>
                <th className="px-6 py-4">Present / Absent</th>
                <th className="px-6 py-4">Attendance %</th>
                <th className="px-6 py-4 text-center">Status for {date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    Loading class register...
                  </td>
                </tr>
              ) : students.length > 0 ? (
                students.map((stu) => {
                  const isPresent = attendanceRecords[stu.id] === 'Present';
                  const pct = stu.attendance_percentage;
                  return (
                    <tr key={stu.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-emerald-400 text-xs shrink-0">
                            {stu.full_name.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-100">{stu.full_name}</div>
                            <div className="text-xs text-slate-400">{stu.dept_name}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono text-emerald-400 font-semibold">
                        {stu.student_id}
                      </td>

                      <td className="px-6 py-4 text-xs font-mono">
                        {stu.total_classes} Classes
                      </td>

                      <td className="px-6 py-4 text-xs">
                        <span className="text-emerald-400 font-semibold">{stu.present_count} P</span> / <span className="text-rose-400 font-semibold">{stu.absent_count} A</span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-24 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                            <div
                              className={`h-full ${pct >= 75 ? 'bg-emerald-500' : pct >= 60 ? 'bg-amber-500' : 'bg-rose-500'}`}
                              style={{ width: `${Math.min(100, pct)}%` }}
                            ></div>
                          </div>
                          <span className={`font-mono text-xs font-bold ${pct >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pct}%
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center">
                        {(user?.role === 'teacher' || user?.role === 'admin') ? (
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(stu.id)}
                            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl font-bold text-xs transition-all shadow-md ${
                              isPresent
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-400 border border-rose-500/40 hover:bg-rose-500/30'
                            }`}
                          >
                            {isPresent ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                            <span>{isPresent ? 'PRESENT' : 'ABSENT'}</span>
                          </button>
                        ) : (
                          <Badge variant={isPresent ? 'success' : 'danger'}>
                            {isPresent ? 'PRESENT' : 'ABSENT'}
                          </Badge>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    No student records found for the selected department.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;

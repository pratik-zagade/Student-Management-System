import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import { Award, Save, CheckCircle2, AlertCircle, BookOpen, User } from 'lucide-react';

const Marks = () => {
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);

  const [deptId, setDeptId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [marksList, setMarksList] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Selected student for grade entry
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [internalMarks, setInternalMarks] = useState(25);
  const [externalMarks, setExternalMarks] = useState(55);

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchMarksData();
  }, [deptId, subjectId]);

  const fetchMetadata = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.departments || []);
      setSubjects(res.data.subjects || []);

      if (res.data.departments.length > 0) setDeptId(res.data.departments[0].id);
      if (res.data.subjects.length > 0) setSubjectId(res.data.subjects[0].id);

      const stuRes = await api.get('/students?limit=50');
      setStudents(stuRes.data.students || []);
      if (stuRes.data.students.length > 0) setSelectedStudentId(stuRes.data.students[0].id);
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
  };

  const fetchMarksData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        dept_id: deptId,
        subject_id: subjectId
      });
      const res = await api.get(`/marks?${params.toString()}`);
      setMarksList(res.data.marks || []);
    } catch (err) {
      console.error('Error fetching marks:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateGrade = (intM, extM) => {
    const total = (parseFloat(intM) || 0) + (parseFloat(extM) || 0);
    let grade = 'F';
    if (total >= 90) grade = 'A+';
    else if (total >= 80) grade = 'A';
    else if (total >= 70) grade = 'B+';
    else if (total >= 60) grade = 'B';
    else if (total >= 50) grade = 'C';
    else if (total >= 40) grade = 'D';

    return {
      total,
      grade,
      status: total >= 40 ? 'Pass' : 'Fail'
    };
  };

  const handleSaveMark = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !subjectId) {
      alert('Please select a student and a subject.');
      return;
    }
    setSaving(true);
    setSuccessMsg('');
    try {
      await api.post('/marks', {
        student_id: parseInt(selectedStudentId),
        subject_id: parseInt(subjectId),
        internal_marks: parseFloat(internalMarks),
        external_marks: parseFloat(externalMarks)
      });

      setSuccessMsg('Student marks and grade updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchMarksData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record marks.');
    } finally {
      setSaving(false);
    }
  };

  const preview = calculateGrade(internalMarks, externalMarks);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <Award className="w-7 h-7 text-amber-400" />
            <span>Marks & Grading Module</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configurable internal and external marks entry, automatic letter grade assigning, and result status.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Entry Form (Teachers & Admin) */}
      {(user?.role === 'teacher' || user?.role === 'admin') && (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="font-bold text-slate-100 text-base border-b border-slate-800 pb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Input / Update Student Grade</span>
          </h3>

          <form onSubmit={handleSaveMark} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Select Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Internal (Max 30)</label>
              <input
                type="number"
                min="0"
                max="30"
                required
                value={internalMarks}
                onChange={(e) => setInternalMarks(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">External (Max 70)</label>
              <input
                type="number"
                min="0"
                max="70"
                required
                value={externalMarks}
                onChange={(e) => setExternalMarks(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-200 px-3 py-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-lg shadow-amber-600/20 transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Grade'}</span>
              </button>
            </div>
          </form>

          {/* Live Preview Box */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
            <span>Calculated Preview: Total: <strong className="text-white font-mono">{preview.total}/100</strong></span>
            <div className="flex items-center gap-3">
              <span>Grade: <strong className="text-amber-400 font-mono text-sm">{preview.grade}</strong></span>
              <Badge variant={preview.status === 'Pass' ? 'success' : 'danger'}>{preview.status}</Badge>
            </div>
          </div>
        </div>
      )}

      {/* Filter Header */}
      <div className="glass-card p-4 rounded-3xl border border-slate-800 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <select
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>
        <div className="text-xs text-slate-400">
          Showing <span className="font-semibold text-slate-200">{marksList.length}</span> grade records
        </div>
      </div>

      {/* Marks List Table */}
      <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Internal (30)</th>
                <th className="px-6 py-4">External (70)</th>
                <th className="px-6 py-4">Total (100)</th>
                <th className="px-6 py-4">Grade</th>
                <th className="px-6 py-4">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-400">
                    Loading marksheets...
                  </td>
                </tr>
              ) : marksList.length > 0 ? (
                marksList.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-100">{m.student_name}</div>
                      <div className="text-xs font-mono text-amber-400">{m.student_code}</div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-slate-200">{m.subject_name}</div>
                      <div className="text-xs font-mono text-slate-400">{m.subject_code}</div>
                    </td>

                    <td className="px-6 py-4 font-mono text-slate-300">{m.internal_marks}</td>
                    <td className="px-6 py-4 font-mono text-slate-300">{m.external_marks}</td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-100">{m.total_marks}</td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold font-mono text-xs">
                        {m.grade}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Badge variant={m.result_status === 'Pass' ? 'success' : 'danger'}>
                        {m.result_status}
                      </Badge>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-400">
                    No marks records found for this selection.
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

export default Marks;

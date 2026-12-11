import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { Building2, Plus, BookOpen, GraduationCap, Code } from 'lucide-react';

const Departments = () => {
  const { user } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);

  const [deptForm, setDeptForm] = useState({ code: '', name: '', head_of_dept: '' });
  const [courseForm, setCourseForm] = useState({ dept_id: '', code: '', name: '', duration_years: 4 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.departments || []);
      setCourses(res.data.courses || []);
      setSubjects(res.data.subjects || []);
      if (res.data.departments.length > 0) setCourseForm(prev => ({ ...prev, dept_id: res.data.departments[0].id }));
    } catch (err) {
      console.error('Error fetching departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/departments', deptForm);
      setIsDeptModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create department.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/departments/courses', courseForm);
      setIsCourseModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create course.');
    } className;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <Building2 className="w-7 h-7 text-cyan-400" />
            <span>Departments, Courses & Subjects</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Academic structure, course curriculum, and subject allocations.
          </p>
        </div>

        {user?.role === 'admin' && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDeptModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs shadow-lg shadow-cyan-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Department</span>
            </button>
            <button
              onClick={() => setIsCourseModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </button>
          </div>
        )}
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {departments.map((dept) => {
          const deptCourses = courses.filter(c => c.dept_id === dept.id);
          return (
            <div key={dept.id} className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 hover:border-cyan-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold font-mono text-xs">
                  {dept.code}
                </span>
                <Building2 className="w-5 h-5 text-slate-500" />
              </div>

              <div>
                <h3 className="font-bold text-slate-100 text-base">{dept.name}</h3>
                <p className="text-xs text-slate-400 mt-1">HOD: <strong className="text-slate-200">{dept.head_of_dept || 'Dr. Suresh Varma'}</strong></p>
              </div>

              <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1">
                <div className="font-semibold text-slate-300">Programs ({deptCourses.length}):</div>
                {deptCourses.map(c => (
                  <div key={c.id} className="text-slate-400 truncate">• {c.name}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Dept Modal */}
      <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title="Create New Department" maxWidth="max-w-md">
        <form onSubmit={handleCreateDept} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Department Code (e.g. CS, AIML) *</label>
            <input
              type="text"
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Department Name *</label>
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="Computer Science & Engineering"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Head of Department (HOD)</label>
            <input
              type="text"
              value={deptForm.head_of_dept}
              onChange={(e) => setDeptForm({ ...deptForm, head_of_dept: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="Dr. Suresh Varma"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsDeptModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500"
            >
              {saving ? 'Creating...' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Course Modal */}
      <Modal isOpen={isCourseModalOpen} onClose={() => setIsCourseModalOpen(false)} title="Create New Degree Program" maxWidth="max-w-md">
        <form onSubmit={handleCreateCourse} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Department</label>
            <select
              value={courseForm.dept_id}
              onChange={(e) => setCourseForm({ ...courseForm, dept_id: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            >
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Course Code *</label>
            <input
              type="text"
              required
              value={courseForm.code}
              onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="BTECH-CS"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Course Full Title *</label>
            <input
              type="text"
              required
              value={courseForm.name}
              onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="B.Tech Computer Science & Engineering"
            />
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsCourseModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500"
            >
              {saving ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Departments;

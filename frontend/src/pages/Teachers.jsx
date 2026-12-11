import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import { UserCheck, Plus, Mail, Phone, Building2, UserPlus } from 'lucide-react';

const Teachers = () => {
  const { user } = useAuth();

  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    teacher_id: '',
    full_name: '',
    email: '',
    password: 'teacher123',
    phone: '',
    dept_id: '',
    designation: 'Assistant Professor'
  });

  useEffect(() => {
    fetchTeachers();
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.departments || []);
      if (res.data.departments.length > 0) setFormData(prev => ({ ...prev, dept_id: res.data.departments[0].id }));
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  };

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/teachers');
      setTeachers(res.data.teachers || []);
    } catch (err) {
      console.error('Error fetching teachers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    const num = Math.floor(100 + Math.random() * 900);
    setFormData({
      teacher_id: `TCH${num}`,
      full_name: '',
      email: '',
      password: 'teacher123',
      phone: '+91 98765 43210',
      dept_id: departments[0]?.id || '',
      designation: 'Assistant Professor'
    });
    setIsModalOpen(true);
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/teachers', formData);
      setIsModalOpen(false);
      fetchTeachers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add faculty member.');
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
            <UserCheck className="w-7 h-7 text-amber-400" />
            <span>Faculty & Teachers Directory</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Professors, department heads, and academic staff directory.
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={handleOpenModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-lg shadow-amber-600/25 transition-all"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Faculty</span>
          </button>
        )}
      </div>

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 p-8 text-center text-slate-400">Loading faculty members...</div>
        ) : teachers.length > 0 ? (
          teachers.map((t) => (
            <div key={t.id} className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 hover:border-amber-500/30 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-amber-500/20 shrink-0">
                  {t.full_name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-100 text-base">{t.full_name}</h3>
                  <span className="text-xs font-mono text-amber-400 font-semibold">{t.teacher_id}</span>
                  <p className="text-xs text-slate-400 mt-0.5">{t.designation}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-300 space-y-2">
                <div className="flex items-center gap-2 text-slate-400">
                  <Building2 className="w-4 h-4 text-slate-500" />
                  <span>{t.dept_name || 'Computer Science'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span>{t.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>{t.phone || '+91 98765 43210'}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-3 p-8 text-center text-slate-400">No faculty records found.</div>
        )}
      </div>

      {/* Add Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Faculty Member">
        <form onSubmit={handleAddTeacher} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Faculty ID *</label>
              <input
                type="text"
                required
                value={formData.teacher_id}
                onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
                placeholder="Prof. Dr. Suresh Varma"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
                placeholder="teacher@college.edu"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
              <select
                value={formData.dept_id}
                onChange={(e) => setFormData({ ...formData, dept_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Designation</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
                placeholder="Assistant Professor / HOD"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-sm text-slate-300 bg-slate-800 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-500"
            >
              {saving ? 'Saving...' : 'Register Faculty'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Teachers;

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import { FileSpreadsheet, Plus, Clock, CheckCircle, Calendar, User, FileText } from 'lucide-react';

const Assignments = () => {
  const { user } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Create Assignment Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dept_id: '',
    subject_id: '',
    deadline: ''
  });

  useEffect(() => {
    fetchAssignments();
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data.departments || []);
      setSubjects(res.data.subjects || []);
      if (res.data.departments.length > 0) setFormData(prev => ({ ...prev, dept_id: res.data.departments[0].id }));
      if (res.data.subjects.length > 0) setFormData(prev => ({ ...prev, subject_id: res.data.subjects[0].id }));
    } catch (err) {
      console.error('Error fetching metadata:', err);
    }
  };

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments');
      setAssignments(res.data.assignments || []);
    } catch (err) {
      console.error('Error fetching assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/assignments', formData);
      setIsModalOpen(false);
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitAssignment = async (assignmentId) => {
    try {
      await api.post(`/assignments/${assignmentId}/submit`, {
        submission_text: 'Assignment solution submitted online.'
      });
      alert('Assignment submitted successfully!');
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit assignment.');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <FileSpreadsheet className="w-7 h-7 text-purple-400" />
            <span>Academic Assignments & Deadlines</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Faculty posts assignments, coursework submission deadlines, and student submission tracking.
          </p>
        </div>

        {(user?.role === 'teacher' || user?.role === 'admin') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Assignment</span>
          </button>
        )}
      </div>

      {/* Assignment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 p-8 text-center text-slate-400">Loading assignments...</div>
        ) : assignments.length > 0 ? (
          assignments.map((item) => (
            <div
              key={item.id}
              className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between space-y-4 hover:border-purple-500/30 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold text-xs font-mono">
                    {item.subject_code || 'CS501'}
                  </span>
                  {user?.role === 'student' && (
                    <Badge variant={item.submission_status === 'Submitted' ? 'success' : 'warning'}>
                      {item.submission_status || 'Pending'}
                    </Badge>
                  )}
                </div>

                <h3 className="font-bold text-slate-100 text-base">{item.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-3">{item.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Deadline: <strong className="text-slate-200">{item.deadline}</strong></span>
                </div>

                {user?.role === 'student' && (
                  <button
                    onClick={() => handleSubmitAssignment(item.id)}
                    disabled={item.submission_status === 'Submitted'}
                    className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-colors ${
                      item.submission_status === 'Submitted'
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-brand-600 hover:bg-brand-500 text-white'
                    }`}
                  >
                    {item.submission_status === 'Submitted' ? 'Submitted' : 'Submit Assignment'}
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 p-8 text-center text-slate-400">No active assignments found.</div>
        )}
      </div>

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Coursework Assignment">
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Assignment Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="e.g. Assignment 1: Data Structures Implementation"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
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
              <label className="block text-xs font-semibold text-slate-300 mb-1">Subject</label>
              <select
                value={formData.subject_id}
                onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Deadline Date *</label>
            <input
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description & Instructions</label>
            <textarea
              rows="4"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100"
              placeholder="Provide assignment guidelines and submission instructions..."
            ></textarea>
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
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-purple-600 hover:bg-purple-500"
            >
              {saving ? 'Publishing...' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Assignments;

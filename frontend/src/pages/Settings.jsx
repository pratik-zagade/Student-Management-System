import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Settings as SettingsIcon, Save, Building2, UserCheck, CheckCircle2, ShieldAlert } from 'lucide-react';

const Settings = () => {
  const { user, settings, updateSystemSettings } = useAuth();

  const [institutionName, setInstitutionName] = useState(settings?.institution_name || 'Sandip University Nashik');
  const [adminName, setAdminName] = useState(user?.name || settings?.admin_name || 'Pratik Zagade');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (settings) {
      if (settings.institution_name) setInstitutionName(settings.institution_name);
      if (settings.admin_name) setAdminName(settings.admin_name);
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!institutionName.trim()) {
      setErrorMsg('Institute / College Name cannot be empty.');
      return;
    }

    if (!adminName.trim()) {
      setErrorMsg('Admin Full Name cannot be empty.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/settings', {
        institution_name: institutionName.trim(),
        admin_name: adminName.trim()
      });

      // Update global context so Navbar, Sidebar, and App header update instantly
      updateSystemSettings({
        institution_name: institutionName.trim(),
        admin_name: adminName.trim()
      });

      setSuccessMsg('System settings updated and persisted successfully in the database!');
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err) {
      console.error('Error saving settings:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to save system settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fadeIn">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-3">
            <SettingsIcon className="w-7 h-7 text-brand-500" />
            <span>System & Institution Settings</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure global college name, administrator details, and application branding.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-3 animate-fadeIn">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Settings Form Card */}
      <div className="glass-card p-6 lg:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-400" />
            <span>General Institution Configuration</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            These values are stored in the SQLite database and updated dynamically across all modules.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                College / Institution Name *
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 pl-10 pr-4 py-3 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all font-medium"
                  placeholder="e.g. Sandip University Nashik"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                This name will automatically appear on the top header, sidebar, login portal, and reports.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Admin Full Name *
              </label>
              <div className="relative">
                <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 pl-10 pr-4 py-3 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all font-medium"
                  placeholder="e.g. Pratik Zagade"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                This name will be saved to your admin user profile and displayed across your dashboard session.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm shadow-xl shadow-brand-600/25 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving to Database...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;

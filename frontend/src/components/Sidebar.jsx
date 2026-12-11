import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Award,
  FileSpreadsheet,
  IndianRupee,
  Megaphone,
  Building2,
  UserCheck,
  Settings,
  LogOut,
  ChevronRight
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout, settings } = useAuth();
  const role = user?.role || 'student';

  const adminLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/students', label: 'Students', icon: GraduationCap },
    { path: '/teachers', label: 'Faculty / Teachers', icon: UserCheck },
    { path: '/departments', label: 'Depts & Courses', icon: Building2 },
    { path: '/attendance', label: 'Attendance Register', icon: CalendarCheck },
    { path: '/marks', label: 'Marks & Grades', icon: Award },
    { path: '/assignments', label: 'Assignments', icon: FileSpreadsheet },
    { path: '/fees', label: 'Fee Management', icon: IndianRupee },
    { path: '/announcements', label: 'Notice Board', icon: Megaphone },
    { path: '/settings', label: 'System Settings', icon: Settings },
  ];

  const teacherLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/students', label: 'My Students', icon: GraduationCap },
    { path: '/attendance', label: 'Mark Attendance', icon: CalendarCheck },
    { path: '/marks', label: 'Gradebook', icon: Award },
    { path: '/assignments', label: 'Post Assignments', icon: FileSpreadsheet },
    { path: '/announcements', label: 'Announcements', icon: Megaphone },
  ];

  const studentLinks = [
    { path: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { path: '/profile', label: 'My Profile', icon: GraduationCap },
    { path: '/attendance', label: 'My Attendance', icon: CalendarCheck },
    { path: '/marks', label: 'My Grade Card', icon: Award },
    { path: '/assignments', label: 'My Assignments', icon: FileSpreadsheet },
    { path: '/fees', label: 'My Fee Status', icon: IndianRupee },
    { path: '/announcements', label: 'Notices', icon: Megaphone },
  ];

  const navItems = role === 'admin' ? adminLinks : role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex flex-col h-full">
        {/* Brand Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm text-white leading-tight truncate">{settings?.institution_name || 'Sandip University Nashik'}</h1>
              <span className="text-[10px] text-indigo-400 font-medium tracking-wide uppercase">College Portal</span>
            </div>
          </div>
        </div>

        {/* User Role Tag */}
        <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-900/40">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-400 font-medium">Logged in as</div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
              role === 'admin' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
              role === 'teacher' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
              'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}>
              {role}
            </span>
          </div>
          <div className="text-sm font-semibold text-slate-200 truncate mt-1">{user?.name || 'User'}</div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600/90 text-white shadow-lg shadow-brand-600/25 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 opacity-90" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/30">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Session</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

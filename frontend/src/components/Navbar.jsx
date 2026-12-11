import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Bell, Menu, User, LogOut, GraduationCap, X, ChevronDown, Settings } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout, settings } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchRef = useRef(null);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const res = await api.get(`/students?search=${encodeURIComponent(searchQuery.trim())}&limit=5`);
          setSearchResults(res.data.students || []);
          setShowDropdown(true);
        } catch (err) {
          console.error('Global search error:', err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Click outside listener for search dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectStudent = (studentId) => {
    setShowDropdown(false);
    setSearchQuery('');
    navigate(`/students/${studentId}`);
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 lg:px-8 flex items-center justify-between">
      {/* Left: Hamburger & Dynamic Page Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-sm font-semibold text-slate-200">{settings?.institution_name || 'Sandip University Nashik'}</h2>
          <p className="text-xs text-slate-400">Academic Year 2024-2025 • Student Information Portal</p>
        </div>
      </div>

      {/* Center: Global Search Bar */}
      <div className="relative flex-1 max-w-md mx-4" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
            placeholder="Search student by Name, ID (STU...), Email, Dept..."
            className="w-full bg-slate-950 border border-slate-800 text-sm text-slate-200 rounded-xl pl-10 pr-8 py-2 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Global Search Results Dropdown */}
        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50">
            <div className="p-2 border-b border-slate-800 flex justify-between items-center text-xs text-slate-400">
              <span>{isSearching ? 'Searching database...' : `Found ${searchResults.length} matching student(s)`}</span>
            </div>
            {searchResults.length > 0 ? (
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {searchResults.map((stu) => (
                  <div
                    key={stu.id}
                    onClick={() => handleSelectStudent(stu.id)}
                    className="p-3 hover:bg-slate-800/80 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-brand-400 text-xs">
                        {stu.full_name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-200">{stu.full_name}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-2">
                          <span className="text-brand-400 font-mono">{stu.student_id}</span>
                          <span>•</span>
                          <span>{stu.dept_code || 'CS'}</span>
                          <span>•</span>
                          <span>Year {stu.year}</span>
                        </div>
                      </div>
                    </div>
                    <GraduationCap className="w-4 h-4 text-slate-500" />
                  </div>
                ))}
              </div>
            ) : (
              !isSearching && (
                <div className="p-4 text-center text-sm text-slate-400">
                  No students found matching "{searchQuery}"
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Right Actions: Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div className="relative">
          <button className="p-2.5 rounded-xl bg-slate-800/60 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-4 ring-slate-900"></span>
          </button>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-3 p-1.5 pr-3 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 border border-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
              {user?.name ? user.name.charAt(0) : 'U'}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-slate-200">{user?.name || 'User'}</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">{user?.role}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-800">
                <p className="text-sm font-semibold text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </div>
              {user?.role === 'admin' && (
                <button
                  onClick={() => { setShowProfileMenu(false); navigate('/settings'); }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <Settings className="w-4 h-4 text-brand-400" />
                  <span>System Settings</span>
                </button>
              )}
              {user?.role === 'student' && user?.studentDbId && (
                <button
                  onClick={() => { setShowProfileMenu(false); navigate(`/students/${user.studentDbId}`); }}
                  className="w-full px-4 py-2 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-brand-400" />
                  <span>My Profile</span>
                </button>
              )}
              <button
                onClick={() => { setShowProfileMenu(false); logout(); }}
                className="w-full px-4 py-2 text-left text-sm text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

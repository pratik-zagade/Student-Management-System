import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import {
  GraduationCap,
  UserCheck,
  BookOpen,
  Building2,
  CalendarCheck,
  IndianRupee,
  Megaphone,
  PlusCircle,
  FileSpreadsheet,
  Award,
  ChevronRight,
  TrendingUp,
  BarChart2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    metrics: {
      totalStudents: 0,
      totalTeachers: 0,
      totalCourses: 0,
      totalDepartments: 0,
      todayAttendancePct: 0,
      pendingFees: 0,
      paidFees: 0,
      totalCollectibleFees: 0
    },
    charts: {
      deptDistribution: [],
      gradeDistribution: [],
      feeDistribution: []
    },
    recentAnnouncements: []
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setData(res.data);
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 lg:p-8 rounded-3xl bg-gradient-to-r from-brand-900/60 via-slate-900 to-slate-900 border border-slate-800 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold mb-2">
              <span>Academic Administration Dashboard</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white">
              Welcome back, {user?.name || 'Academic Administrator'}!
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Overview of student metrics, attendance tracking, grade distributions, and institution analytics.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user?.role === 'admin' && (
              <>
                <button
                  onClick={() => navigate('/students')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-lg shadow-brand-600/20 transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Student</span>
                </button>
                <button
                  onClick={() => navigate('/fees')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all"
                >
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                  <span>Manage Fees</span>
                </button>
              </>
            )}
            {user?.role === 'teacher' && (
              <>
                <button
                  onClick={() => navigate('/attendance')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Mark Attendance</span>
                </button>
                <button
                  onClick={() => navigate('/marks')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-lg shadow-amber-600/20 transition-all"
                >
                  <Award className="w-4 h-4" />
                  <span>Enter Marks</span>
                </button>
              </>
            )}
            {user?.role === 'student' && (
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-lg shadow-brand-600/20 transition-all"
              >
                <GraduationCap className="w-4 h-4" />
                <span>View Full Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Students"
          value={data.metrics.totalStudents}
          subtext="Active Enrolled"
          icon={GraduationCap}
          color="indigo"
        />
        <StatCard
          title="Total Teachers"
          value={data.metrics.totalTeachers}
          subtext="Faculty Members"
          icon={UserCheck}
          color="amber"
        />
        <StatCard
          title="Total Courses"
          value={data.metrics.totalCourses}
          subtext="Degree Programs"
          icon={BookOpen}
          color="purple"
        />
        <StatCard
          title="Departments"
          value={data.metrics.totalDepartments}
          subtext="Academic Wings"
          icon={Building2}
          color="cyan"
        />
        <StatCard
          title="Attendance %"
          value={`${data.metrics.todayAttendancePct}%`}
          subtext="Average Attendance"
          icon={CalendarCheck}
          color="emerald"
        />
        <StatCard
          title="Pending Fees"
          value={`₹${(data.metrics.pendingFees / 100000).toFixed(2)}L`}
          subtext="Uncollected Balance"
          icon={IndianRupee}
          color="rose"
        />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Department Distribution Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-100 text-base">Department Distribution</h3>
              <p className="text-xs text-slate-400">Student count by department</p>
            </div>
            <BarChart2 className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.deptDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="code" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grade Distribution Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-100 text-base">Grade Distribution</h3>
              <p className="text-xs text-slate-400">Overall academic grade breakdown</p>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="grade" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Collection Breakdown */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col justify-between lg:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-100 text-base">Fee Collection Status</h3>
              <p className="text-xs text-slate-400">Paid vs Pending Fee Breakdown</p>
            </div>
            <IndianRupee className="w-5 h-5 text-amber-400" />
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.charts.feeDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {data.charts.feeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Announcements & Recent Notices */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">Campus Notice Board & Announcements</h3>
              <p className="text-xs text-slate-400">Latest official notices and academic updates</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/announcements')}
            className="flex items-center gap-1 text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
          >
            <span>View All Notices</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {data.recentAnnouncements.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant={item.priority.toLowerCase()}>{item.priority} Priority</Badge>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-400 font-medium">By {item.author_name}</span>
                </div>
                <h4 className="font-semibold text-slate-200 text-sm">{item.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
              </div>
              <div className="text-xs text-slate-500 shrink-0 font-mono">
                {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

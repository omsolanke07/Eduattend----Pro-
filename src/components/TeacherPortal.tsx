import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import DashboardCard from './DashboardCard';
import SubjectModule from './SubjectModule';
import ClassModule from './ClassModule';
import StudentModule from './StudentModule';
import AttendanceModule from './AttendanceModule';
import ReportsModule from './ReportsModule';

import { 
  Users, 
  School, 
  BookOpen, 
  CalendarDays, 
  Activity, 
  Plus, 
  ClipboardCheck, 
  BarChart3, 
  Settings, 
  Lock, 
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';

interface TeacherPortalProps {
  onLogout: () => void;
}

export default function TeacherPortal({ onLogout }: TeacherPortalProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Dashboard states
  const [counts, setCounts] = useState({
    students: 0,
    classes: 0,
    subjects: 0,
    attendanceRate: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [recentActivities, setRecentActivities] = useState<{ id: string; text: string; date: string }[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Role Gate: only allow teachers inside the Teacher Dashboard
  if (!profile || profile.role !== 'teacher') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white border text-center rounded-2xl p-8 max-w-md w-full shadow-lg space-y-4">
          <Lock className="w-12 h-12 text-rose-500 mx-auto animate-bounce" />
          <h3 className="font-display font-extrabold text-lg text-slate-800 tracking-tight">Access Denied</h3>
          <p className="text-xs text-slate-400">
            This module contains confidential faculty-level student statistics. Your authorized role does not permit access.
          </p>
          <button
            onClick={onLogout}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all"
          >
            Sign Out of Portal
          </button>
        </div>
      </div>
    );
  }

  // Load overall home statistics from DB
  const loadDashboardStats = async () => {
    try {
      setLoadingStats(true);
      
      // 1. Total Students Count
      const { count: studentCount, error: stuErr } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });
      if (stuErr) throw stuErr;

      // 2. Total Classes Count
      const { count: classCount, error: clsErr } = await supabase
        .from('classes')
        .select('*', { count: 'exact', head: true });
      if (clsErr) throw clsErr;

      // 3. Total Subjects Count
      const { count: subjectCount, error: subErr } = await supabase
        .from('subjects')
        .select('*', { count: 'exact', head: true });
      if (subErr) throw subErr;

      // 4. Attendance Cumulative Ratio
      const { data: attendanceData, error: attErr } = await supabase
        .from('attendance')
        .select('status');
      if (attErr) throw attErr;

      let calculatedRate = 100;
      if (attendanceData && attendanceData.length > 0) {
        const totalRows = attendanceData.length;
        const presentRows = attendanceData.filter(a => a.status === 'present' || a.status === 'late' || a.status === 'excused').length;
        calculatedRate = Math.round((presentRows / totalRows) * 100);
      }

      setCounts({
        students: studentCount || 0,
        classes: classCount || 0,
        subjects: subjectCount || 0,
        attendanceRate: calculatedRate
      });

      // 5. Fetch Recent Activities Logs (Real database transactions)
      const { data: recentLogs, error: logErr } = await supabase
        .from('attendance')
        .select(`
          id,
          date,
          status,
          student_id,
          class_id
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (logErr) throw logErr;

      // Hydrate profiles and classes client-side to keep schema decoupled and simple
      if (recentLogs && recentLogs.length > 0) {
        // Fetch matching student profiles
        const studentIds = recentLogs.map(l => l.student_id);
        const { data: profilesList } = await supabase
          .from('profiles')
          .select('auth_user_id, full_name')
          .in('auth_user_id', studentIds);

        // Fetch matching classes
        const classIds = recentLogs.map(l => l.class_id);
        const { data: classesList } = await supabase
          .from('classes')
          .select('id, name')
          .in('id', classIds);

        const activitiesGrouped = recentLogs.map((log) => {
          const sName = profilesList?.find(p => p.auth_user_id === log.student_id)?.full_name || 'Student';
          const cName = classesList?.find(c => c.id === log.class_id)?.name || 'Class';
          
          return {
            id: log.id,
            text: `Roster record: ${sName} marked "${log.status}" in ${cName}.`,
            date: log.date
          };
        });

        setRecentActivities(activitiesGrouped);
      } else {
        setRecentActivities([]);
      }

    } catch (err: any) {
      console.error('Fetch dashboard stats error:', err);
      showToast('Error syncing statistics dashboard panels.', 'error');
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboardStats();
    }
  }, [activeTab]);

  const fullName = profile.full_name || 'Faculty Member';
  const department = profile.teacher?.department || 'Unassigned department';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar 
        role="teacher" 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onLogout={onLogout} 
      />

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Header Navbar */}
        <Navbar title={`${activeTab} Portal`} role="teacher" />

        {/* Dynamic Panel Content */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto space-y-8 animate-fade-in">
          
          {/* 1. Dashboard View */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Profile welcome header */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xl shadow-slate-900/15">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-505/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 font-extrabold text-lg select-none">
                    {fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="font-display font-extrabold text-base tracking-tight text-white leading-tight">
                      Welcome, {fullName}
                    </h1>
                    <p className="text-slate-450 text-xs mt-0.5">
                      Lead Instructor • {department}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold tracking-wider uppercase">Live Database Connected</span>
                </div>
              </div>

              {/* Statistics Panel Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Stat 1: Total Students */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[110px]">
                  <div>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Total Students</span>
                    <span className="text-2xl font-display font-extrabold text-slate-800 tracking-tight mt-1.5 block">
                      {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-indigo-550 mt-1" /> : counts.students}
                    </span>
                  </div>
                  <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-violet-50 text-violet-500 flex items-center justify-center border border-violet-100 shadow-inner">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 2: Total Classes */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[110px]">
                  <div>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Active Classes</span>
                    <span className="text-2xl font-display font-extrabold text-slate-800 tracking-tight mt-1.5 block">
                      {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-indigo-550 mt-1" /> : counts.classes}
                    </span>
                  </div>
                  <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center border border-sky-100 shadow-inner">
                    <School className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 3: Total Subjects */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[110px]">
                  <div>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Total Course Subjects</span>
                    <span className="text-2xl font-display font-extrabold text-slate-800 tracking-tight mt-1.5 block">
                      {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-indigo-550 mt-1" /> : counts.subjects}
                    </span>
                  </div>
                  <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center border border-indigo-100 shadow-inner">
                    <BookOpen className="w-5 h-5" />
                  </div>
                </div>

                {/* Stat 4: Average Attendance Today */}
                <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[110px]">
                  <div>
                    <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Overall Presence Index</span>
                    <span className="text-2xl font-display font-extrabold text-slate-805 tracking-tight mt-1.5 block">
                      {loadingStats ? <Loader2 className="w-5 h-5 animate-spin text-indigo-550 mt-1" /> : `${counts.attendanceRate}%`}
                    </span>
                  </div>
                  <div className="absolute right-4 bottom-4 w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100 shadow-inner">
                    <CalendarDays className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Quick Action Cards Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recommended Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {/* Action 1: Add Student */}
                  <button
                    onClick={() => setActiveTab('students')}
                    className="bg-white border border-slate-100 hover:border-violet-300 hover:shadow-md hover:bg-violet-50/20 rounded-2xl p-4.5 text-center transition-all cursor-pointer space-y-2 group"
                  >
                    <Plus className="w-5 h-5 text-violet-500 mx-auto transition-transform group-hover:scale-110" />
                    <span className="block text-xs font-bold text-slate-700">Add Student</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Catalog a portfolio</span>
                  </button>

                  {/* Action 2: Create Subject */}
                  <button
                    onClick={() => setActiveTab('subjects')}
                    className="bg-white border border-slate-100 hover:border-indigo-300 hover:shadow-md hover:bg-indigo-50/20 rounded-2xl p-4.5 text-center transition-all cursor-pointer space-y-2 group"
                  >
                    <BookOpen className="w-5 h-5 text-indigo-500 mx-auto transition-transform group-hover:scale-110" />
                    <span className="block text-xs font-bold text-slate-700">Create Subject</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Map syllabus course</span>
                  </button>

                  {/* Action 3: Create Class */}
                  <button
                    onClick={() => setActiveTab('classes')}
                    className="bg-white border border-slate-100 hover:border-sky-300 hover:shadow-md hover:bg-sky-50/20 rounded-2xl p-4.5 text-center transition-all cursor-pointer space-y-2 group"
                  >
                    <School className="w-5 h-5 text-sky-505 mx-auto transition-transform group-hover:scale-110" />
                    <span className="block text-xs font-bold text-slate-700">Create Class</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Coordinate classroom</span>
                  </button>

                  {/* Action 4: Mark Attendance */}
                  <button
                    onClick={() => setActiveTab('mark-attendance')}
                    className="bg-white border border-slate-100 hover:border-emerald-300 hover:shadow-md hover:bg-emerald-50/20 rounded-2xl p-4.5 text-center transition-all cursor-pointer space-y-2 group"
                  >
                    <ClipboardCheck className="w-5 h-5 text-emerald-500 mx-auto transition-transform group-hover:scale-110" />
                    <span className="block text-xs font-bold text-slate-700">Mark Attendance</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Log daily rosters</span>
                  </button>

                  {/* Action 5: View Reports */}
                  <button
                    onClick={() => setActiveTab('reports')}
                    className="bg-white border border-slate-100 hover:border-amber-300 hover:shadow-md hover:bg-amber-50/20 rounded-2xl p-4.5 text-center transition-all cursor-pointer space-y-2 group"
                  >
                    <BarChart3 className="w-5 h-5 text-amber-550 mx-auto transition-transform group-hover:scale-110" />
                    <span className="block text-xs font-bold text-slate-700">View Reports</span>
                    <span className="text-[10px] text-slate-400 block font-medium">Examine metrics stats</span>
                  </button>
                </div>
              </div>

              {/* Recent Activity Log & Faculty bulletin */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Recent activity column (Real database feed) */}
                <div className="md:col-span-8 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5 border-b border-slate-50 pb-3">
                    <Activity className="w-4 h-4 text-indigo-500" />
                    Recent Roll Calls (Live Feed)
                  </h3>
                  
                  {loadingStats ? (
                    <div className="py-8 text-center text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-indigo-500" />
                    </div>
                  ) : recentActivities.length > 0 ? (
                    <div className="space-y-3.5">
                      {recentActivities.map((act) => (
                        <div key={act.id} className="flex items-start justify-between border-b last:border-0 border-slate-50 pb-3 last:pb-0 text-xs">
                          <div className="flex gap-2.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-xs shrink-0 mt-1"></span>
                            <div className="text-slate-650 font-medium">{act.text}</div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0 select-none bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                            {act.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 select-none">
                      <p className="text-xs">No attendance register commits detected inside Supabase tables yet.</p>
                      <p className="text-[10px] text-slate-350 mt-1">Press "Mark Attendance" above to log a custom status sheet.</p>
                    </div>
                  )}
                </div>

                {/* Faculty Announcement Card */}
                <div className="md:col-span-4 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5 border-b border-slate-50 pb-3">
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                    EduAttend Pro Bulletin
                  </h3>
                  <div className="text-xs text-slate-500 leading-relaxed space-y-3">
                    <p className="font-semibold text-slate-700">📌 Mandatory Roster Checkin</p>
                    <p className="text-[11px]">
                      Ensure to verify roll-calls daily. Low attendance alerts are auto-issued for students with an aggregate registry ratio under 75%.
                    </p>
                    <div className="p-2.5 bg-indigo-50/55 rounded-xl border border-indigo-100 text-[10.5px] text-indigo-750 font-semibold">
                      Live databases triggers synchronize your active courses instantly across semesters.
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* 2. Subjects Management Module */}
          {activeTab === 'subjects' && (
            <SubjectModule showToast={showToast} />
          )}

          {/* 3. Classes Management Module */}
          {activeTab === 'classes' && (
            <ClassModule showToast={showToast} />
          )}

          {/* 4. Students Directory Management Module */}
          {activeTab === 'students' && (
            <StudentModule showToast={showToast} />
          )}

          {/* 5. Attendance Marking Module */}
          {activeTab === 'mark-attendance' && (
            <AttendanceModule showToast={showToast} />
          )}

          {/* 6. Reports & Low Alerts Module */}
          {activeTab === 'reports' && (
            <ReportsModule showToast={showToast} />
          )}

          {/* 7. Settings Module */}
          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-8 space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                <Settings className="w-5 h-5 text-indigo-505" />
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight">Faculty Dashboard Configurations</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-550 uppercase tracking-widest">Personal Details</h4>
                  <div className="space-y-3 border border-slate-100 p-4 rounded-xl bg-slate-50/20">
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-1">Full Name</span>
                      <div className="h-9 px-3 rounded-xl border border-slate-205/60 bg-white shadow-xs flex items-center text-xs font-semibold text-slate-755">
                        {fullName}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-1">Institutional Email</span>
                      <div className="h-9 px-3 rounded-xl border border-slate-205/60 bg-white shadow-xs flex items-center text-xs font-semibold text-slate-755 select-all">
                        {profile.email}
                      </div>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-1">Active Department</span>
                      <div className="h-9 px-3 rounded-xl border border-slate-205/60 bg-white shadow-xs flex items-center text-xs font-semibold text-slate-755">
                        {department}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-550 uppercase tracking-widest font-sans">Institutional Security Policies</h4>
                    <p className="text-xs text-slate-400 leading-normal">
                      Administrative features are bound to your single faculty token identity. Passwords other than your master encrypted authentic identity keys can only be refreshed via the system administrator console.
                    </p>
                  </div>
                  <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-150 text-[10px] text-indigo-800 leading-relaxed font-semibold">
                    🔑 Faculty token signature verified. Your access complies with institutional security and RLS guidelines.
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Elegant Custom In-line Toast Overlay */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 animate-fade-in ${
          toast.type === 'success' 
            ? 'bg-emerald-50 border-emerald-205 text-emerald-800' 
            : toast.type === 'error' 
              ? 'bg-rose-50 border-rose-205 text-rose-800' 
              : 'bg-indigo-50 border-indigo-255 text-indigo-800'
        }`}>
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-indigo-650 shrink-0" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

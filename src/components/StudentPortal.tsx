import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../context/AuthContext';
import DashboardCard from './DashboardCard';
import ProfileCard from './ProfileCard';
import EmptyState from './EmptyState';
import TableContainer from './TableContainer';
import { 
  User, 
  Percent, 
  BookOpen, 
  BellRing, 
  FileClock, 
  FolderGit, 
  Settings2,
  Lock,
  ArrowRight,
  Info
} from 'lucide-react';

interface StudentPortalProps {
  onLogout: () => void;
}

export default function StudentPortal({ onLogout }: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { profile } = useAuth();

  const fullName = profile?.full_name || 'Anonymous Student';
  const rollNumber = profile?.student?.roll_number || 'N/A';
  const department = profile?.student?.department || 'N/A';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <Sidebar 
        role="student" 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onLogout={onLogout} 
      />

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Header Navbar */}
        <Navbar title={`${activeTab} portal`} role="student" />

        {/* Dynamic Panel Content */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto space-y-8 animate-fade-in">
          
          {/* 1. Dashboard View (Displays all 6 required containers in order) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Alert explaining empty bindable states */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg shadow-slate-900/10">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-slate-800 text-indigo-400 border border-slate-705 shrink-0">
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm tracking-wide">Phase 1: Pure Unbound Frontend Structure</h4>
                    <p className="text-slate-400 text-xs mt-0.5 max-w-2xl leading-relaxed">
                      Every section of this dashboard is fully set up with standard CSS anchors but holds zero dummy data or hardcoded mock files. Ready to receive Supabase backend hook-ups.
                    </p>
                  </div>
                </div>
                <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-[10px] font-mono text-emerald-450 font-bold tracking-wider uppercase">Session Active</span>
                </div>
              </div>

              {/* Grid of Dashboard Sections */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                
                {/* 1. Profile Container (Left Column, taking md:col-span-3, md:row-span-3) */}
                <DashboardCard 
                  title="1. Student Profile" 
                  subtitle="Active student identity parameters"
                  badge="Student Info"
                  id="student-profile-container"
                  dotColor="bg-indigo-500"
                  className="col-span-12 md:col-span-3 md:row-span-3 flex flex-col justify-between"
                >
                  <div className="space-y-4 flex-1 flex flex-col justify-between py-2">
                    {/* Profile Initials Display */}
                    <div className="flex items-center justify-center text-center">
                      <div className="w-24 h-24 rounded-full bg-slate-50 border-2 border-dashed border-indigo-200 flex flex-col items-center justify-center text-indigo-650 font-extrabold text-lg shadow-inner">
                        {fullName.charAt(0).toUpperCase()}
                        <span className="text-[9px] text-slate-400 font-normal tracking-wide mt-1 uppercase">{profile?.student?.academic_year || 'Active'}</span>
                      </div>
                    </div>

                    {/* Info Fields */}
                    <div className="space-y-3 mt-2 bg-slate-50/55 p-4 rounded-xl border border-slate-100">
                      {/* Name Field Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Full Name
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-semibold text-slate-800 select-none overflow-hidden text-ellipsis whitespace-nowrap">
                          {fullName}
                        </div>
                      </div>

                      {/* Roll Number Field Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Roll Number
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-mono font-bold text-slate-700 select-none">
                          {rollNumber}
                        </div>
                      </div>

                      {/* Department Field Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Department
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-semibold text-slate-600 select-none">
                          {department}
                        </div>
                      </div>
                    </div>
                  </div>
                </DashboardCard>

                {/* 2. Attendance Overview Container */}
                <DashboardCard 
                  title="2. Attendance Overview" 
                  subtitle="Global and current semester attendance analytics"
                  badge="Performance"
                  id="student-attendance-overview"
                  dotColor="bg-emerald-500"
                  className="col-span-12 md:col-span-5 md:row-span-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-1 flex-1 items-stretch min-h-[140px]">
                    {/* Empty Percentage Area */}
                    <div className="border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center p-4 text-center hover:bg-slate-55/60 transition-colors">
                      <Percent className="w-5 h-5 text-slate-300 mb-1" />
                      <span className="text-[11px] font-bold text-slate-500">Empty Percentage Area</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Unbound Float</span>
                    </div>

                    {/* Empty Statistics Area */}
                    <div className="border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center p-4 text-center hover:bg-slate-55/60 transition-colors">
                      <Percent className="w-5 h-5 text-slate-300 mb-1" />
                      <span className="text-[11px] font-bold text-slate-500">Empty Statistics Area</span>
                      <span className="text-[9px] text-slate-400 mt-0.5 font-mono">Tally Math</span>
                    </div>
                  </div>
                </DashboardCard>

                {/* 4. Notifications Container */}
                <DashboardCard 
                  title="4. Notifications Container" 
                  subtitle="Push news & warnings feed"
                  badge="Feed"
                  id="student-notifications-container"
                  dotColor="bg-amber-500"
                  className="col-span-12 md:col-span-4 md:row-span-2"
                >
                  <div className="py-1 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center p-4 text-center hover:bg-slate-55/60 transition-colors h-full">
                      <BellRing className="w-5 h-5 text-slate-300 mb-1" />
                      <span className="text-[11px] font-bold text-slate-500">Empty Notifications Area</span>
                      <span className="text-[9px] text-slate-400 mt-0.5">Real-time alerts load here</span>
                    </div>
                  </div>
                </DashboardCard>

                {/* 3. Subjects Container */}
                <DashboardCard 
                  title="3. Subjects Container" 
                  subtitle="Course registration & track sheet"
                  badge="Academics"
                  id="student-subjects-container"
                  dotColor="bg-blue-500"
                  className="col-span-12 md:col-span-9 md:row-span-2"
                >
                  <div className="py-1 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="h-24 border border-slate-150 bg-slate-50/40 rounded-xl flex flex-col items-center justify-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none border-dashed hover:bg-slate-50 transition-colors">
                        <BookOpen className="w-4 h-4 mb-1" />
                        Dynamic Card 1
                      </div>
                      <div className="h-24 border border-slate-150 bg-slate-50/40 rounded-xl flex flex-col items-center justify-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none border-dashed hover:bg-slate-50 transition-colors">
                        <BookOpen className="w-4 h-4 mb-1" />
                        Dynamic Card 2
                      </div>
                      <div className="h-24 border border-slate-150 bg-slate-50/40 rounded-xl flex flex-col items-center justify-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none border-dashed hover:bg-slate-50 transition-colors">
                        <BookOpen className="w-4 h-4 mb-1" />
                        Dynamic Card 3
                      </div>
                      <div className="h-24 border border-slate-150 bg-slate-50/40 rounded-xl flex flex-col items-center justify-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none border-dashed hover:bg-slate-50 transition-colors">
                        <BookOpen className="w-4 h-4 mb-1" />
                        Dynamic Card 4
                      </div>
                    </div>
                  </div>
                </DashboardCard>

                {/* 5. Leave Request Container */}
                <DashboardCard 
                  title="5. Leave Request Container" 
                  subtitle="Submit leave slips and check approval logs"
                  badge="Slips"
                  id="student-leave-request-container"
                  dotColor="bg-rose-500"
                  className="col-span-12 md:col-span-3 md:row-span-2"
                >
                  <div className="flex flex-col gap-3 py-1 flex-1">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-3 flex flex-col justify-center items-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none hover:bg-slate-50 transition-colors flex-1 min-h-[56px]">
                      Form Area
                    </div>
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-3 flex flex-col justify-center items-center text-slate-350 text-[10px] uppercase font-bold tracking-tight select-none hover:bg-slate-50 transition-colors flex-1 min-h-[56px]">
                      Status Area
                    </div>
                  </div>
                </DashboardCard>

                {/* 6. Portfolio Container */}
                <DashboardCard 
                  title="6. Portfolio Container" 
                  subtitle="Professional achievements & files attachment hubs"
                  badge="Credentials"
                  id="student-portfolio-container"
                  dotColor="bg-purple-500"
                  className="col-span-12 md:row-span-2"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-1 flex-1 items-stretch">
                    <div className="h-20 bg-slate-50 rounded-xl border border-slate-150 border-dashed flex flex-col items-center justify-center text-slate-400 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100/50 transition-colors">
                      Skills
                    </div>
                    <div className="h-20 bg-slate-50 rounded-xl border border-slate-150 border-dashed flex flex-col items-center justify-center text-slate-400 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100/50 transition-colors">
                      Projects
                    </div>
                    <div className="h-20 bg-slate-50 rounded-xl border border-slate-150 border-dashed flex flex-col items-center justify-center text-slate-400 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100/50 transition-colors">
                      Certs
                    </div>
                    <div className="h-20 bg-slate-50 rounded-xl border border-slate-150 border-dashed flex flex-col items-center justify-center text-slate-400 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100/50 transition-colors">
                      Achievements
                    </div>
                    <div className="h-20 bg-slate-50 rounded-xl border border-slate-150 border-dashed flex flex-col items-center justify-center text-slate-400 text-[10px] uppercase font-bold tracking-wider hover:bg-slate-100/50 transition-colors">
                      Resume
                    </div>
                  </div>
                </DashboardCard>

              </div>

            </div>
          )}

          {/* 2. Drilldown Sub-Views based on specific Sidebar Actions */}
          {activeTab === 'attendance' && (
            <div className="space-y-8">
              {/* Detailed Attendance View */}
              <div className="p-6 bg-white border border-slate-100 rounded-2xl">
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight mb-2">My Attendance Logs</h3>
                <p className="text-xs text-slate-400">Detailed overview of daily sessions. Dynamically renders when real database is available.</p>
              </div>
              <TableContainer 
                headers={['#', 'Subject Name', 'Faculty Coordinator', 'Total Hours Conducted', 'Attended Sessions', 'Tally Status']} 
                title="Historical Attendance Index"
                emptyTitle="No Attendance Logs Found"
                emptyDescription="Historical check-ins will dynamically render here when connected to real tables."
              />
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-8">
              <ProfileCard role="student" />
            </div>
          )}

          {activeTab === 'leave-request' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
                  <h3 className="font-display font-bold text-base text-slate-800 mb-2">Create Leave Request</h3>
                  <p className="text-xs text-slate-400 mb-6">File digital absence slips for approval.</p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Reason type</label>
                      <input disabled placeholder="Medical / Academic" className="w-full text-xs p-2.5 border border-slate-150 rounded-lg bg-slate-50/40 cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description slip</label>
                      <textarea disabled placeholder="Enter reasoning..." rows={3} className="w-full text-xs p-2.5 border border-slate-150 rounded-lg bg-slate-50/40 cursor-not-allowed resize-none" />
                    </div>
                    <button disabled className="w-full py-2 bg-indigo-500/20 text-indigo-400 text-xs font-semibold rounded-lg cursor-not-allowed">
                      Submit request (Auth hook needed)
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-2">
                <TableContainer 
                  headers={['Ticket Code', 'Reasoning Type', 'Filed On', 'Review Coordinator', 'Status Flag']} 
                  title="Historical absence slips"
                  emptyTitle="No tickets found"
                  emptyDescription="Slips submitted to faculty coordinates will display status here."
                />
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Settings2 className="w-5 h-5 text-indigo-500" />
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight">System Settings</h3>
              </div>
              <div className="border border-dashed border-slate-200 rounded-xl p-6 bg-slate-50/50 flex flex-col items-center justify-center text-center">
                <Lock className="w-8 h-8 text-slate-350 stroke-[1.25] mb-2.5" />
                <h4 className="text-xs font-semibold text-slate-600 mb-1">Settings controls locked</h4>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  System triggers, auth secret resets, notifications alerts, and API settings are locked until database environment setup completes.
                </p>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

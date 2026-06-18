import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import DashboardCard from './DashboardCard';
import ProfileCard from './ProfileCard';
import EmptyState from './EmptyState';
import TableContainer from './TableContainer';
import { 
  Users, 
  CalendarDays, 
  BarChart3, 
  BellRing, 
  Layers, 
  UserSquare2, 
  Settings2,
  Lock,
  Info,
  Layers2
} from 'lucide-react';

interface TeacherPortalProps {
  onLogout: () => void;
}

export default function TeacherPortal({ onLogout }: TeacherPortalProps) {
  const [activeTab, setActiveTab] = useState('dashboard');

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
        <Navbar title={`${activeTab} portal`} role="teacher" />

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
                    <h4 className="font-display font-bold text-sm tracking-wide">Teacher Dashboard Active</h4>
                    <p className="text-slate-400 text-xs mt-0.5 max-w-2xl leading-relaxed">
                      This interface includes classrooms, registers, and student tallies. All components are bound structure-only, completely free of hardcoded mock state rows, preparing for Supabase hookups in Phase 2.
                    </p>
                  </div>
                </div>
                <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-850 border border-slate-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"></span>
                  <span className="text-[10px] font-mono text-slate-400 font-bold tracking-wider uppercase">Unbound Instance</span>
                </div>
              </div>

              {/* Grid of Dashboard Sections */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                
                {/* 1. Teacher Profile Container */}
                <DashboardCard 
                  title="1. Teacher Profile" 
                  subtitle="Unbound faculty identity card"
                  badge="Faculty Info"
                  id="teacher-profile-container"
                  dotColor="bg-indigo-500"
                  className="col-span-12 md:col-span-3 md:row-span-3 flex flex-col justify-between"
                >
                  <div className="space-y-4 flex-1 flex flex-col justify-between py-2">
                    {/* Profile Image Area */}
                    <div className="flex items-center justify-center">
                      <div className="relative group">
                        <div className="w-24 h-24 rounded-full bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-350 text-xs text-center p-4">
                          Profile Image Area
                        </div>
                      </div>
                    </div>

                    {/* Info Fields */}
                    <div className="space-y-3 mt-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                      {/* Name Field Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Name Field Container
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-mono text-slate-400 select-none">
                          [Awaiting dynamic bind]
                        </div>
                      </div>

                      {/* Department Field Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Department Field Container
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-mono text-slate-400 select-none">
                          [Awaiting dynamic bind]
                        </div>
                      </div>

                      {/* Employee ID Container */}
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                          Employee ID Container
                        </span>
                        <div className="h-9 border border-slate-100 bg-white rounded-lg px-3 flex flex-col justify-center text-xs font-mono text-slate-400 select-none">
                          [Awaiting dynamic bind]
                        </div>
                      </div>
                    </div>
                  </div>
                </DashboardCard>

                {/* 2. Classes Container */}
                <DashboardCard 
                  title="2. Classes Container" 
                  subtitle="Course schedule & batch management"
                  badge="Batches Assigned"
                  id="teacher-classes-container"
                  dotColor="bg-sky-500"
                  className="col-span-12 md:col-span-5 md:row-span-2"
                >
                  <div className="py-2 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-6 bg-slate-50/20 text-center hover:bg-slate-50 transition-colors">
                      <Layers2 className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                      <span className="block text-xs font-bold text-slate-600 mb-1">Dynamic Class Cards Area</span>
                      <p className="text-[10px] text-slate-400 font-mono">Class listings will compile on backend data fetch.</p>
                    </div>
                  </div>
                </DashboardCard>

                {/* 3. Attendance Management Container */}
                <DashboardCard 
                  title="3. Attendance Management" 
                  subtitle="Class rosters for marking daily presence"
                  badge="Rosters"
                  id="teacher-attendance-management"
                  dotColor="bg-emerald-500"
                  className="col-span-12 md:col-span-4 md:row-span-2"
                >
                  <div className="py-2 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-4 bg-slate-50/20 text-center hover:bg-slate-50 transition-colors h-full flex flex-col justify-center items-center">
                      <span className="text-[11px] font-bold text-slate-655">Empty Attendance Table</span>
                      <span className="text-[9px] text-slate-400 mt-1 max-w-xs block mx-auto leading-normal">
                        Select a live class scheduled above to draw structural rows on the interactive roster sheet.
                      </span>
                    </div>
                  </div>
                </DashboardCard>

                {/* 4. Students Container */}
                <DashboardCard 
                  title="4. Students Container" 
                  subtitle="Master student directory catalog"
                  badge="Profiles"
                  id="teacher-student-management"
                  dotColor="bg-violet-500"
                  className="col-span-12 md:col-span-8 md:row-span-2"
                >
                  <div className="py-2 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-4 bg-slate-50/20 text-center hover:bg-slate-50 transition-colors h-full flex flex-col justify-center items-center font-mono text-[10px]">
                      <Users className="w-5 h-5 text-slate-300 mb-1" />
                      <span className="text-[11px] font-bold text-slate-655 font-sans">Empty Student List Table</span>
                      <span className="text-[9px] text-slate-400 mt-1 uppercase">Profiles refresh post-query</span>
                    </div>
                  </div>
                </DashboardCard>

                {/* 5. Reports Container */}
                <DashboardCard 
                  title="5. Reports Container" 
                  subtitle="System metrics logs & export summaries"
                  badge="Performance"
                  id="teacher-reports-container"
                  dotColor="bg-amber-500"
                  className="col-span-12 md:col-span-4 md:row-span-2"
                >
                  <div className="py-2 flex-1 flex flex-col justify-center min-h-[140px]">
                    <div className="border-2 border-dashed border-slate-100 rounded-xl p-4 bg-slate-50/20 text-center hover:bg-slate-50 transition-colors h-full flex flex-col justify-center items-center">
                      <BarChart3 className="w-5 h-5 text-slate-300 mb-1" />
                      <span className="text-[11px] font-bold text-slate-655">Empty Reports Area</span>
                      <span className="text-[9px] text-slate-400 mt-1">Visual feedback parameters load post calculation.</span>
                    </div>
                  </div>
                </DashboardCard>

                {/* 6. Notifications Container */}
                <DashboardCard 
                  title="6. Notifications Container" 
                  subtitle="System push logs & alerts"
                  badge="Bulletins"
                  id="teacher-notifications-container"
                  dotColor="bg-rose-500"
                  className="col-span-12 md:row-span-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-1 flex-1">
                    <div className="h-16 rounded-xl border border-dashed border-slate-205 flex items-center justify-center text-slate-400 font-mono text-[10px] tracking-tight uppercase bg-slate-55/40 hover:bg-slate-100/50 transition-colors select-none">
                      Warning Feed
                    </div>
                    <div className="h-16 rounded-xl border border-dashed border-slate-205 flex items-center justify-center text-slate-400 font-mono text-[10px] tracking-tight uppercase bg-slate-55/40 hover:bg-slate-100/50 transition-colors select-none">
                      Approval Bulletins
                    </div>
                    <div className="h-16 rounded-xl border border-dashed border-slate-205 flex items-center justify-center text-slate-400 font-mono text-[10px] tracking-tight uppercase bg-slate-55/40 hover:bg-slate-100/50 transition-colors select-none">
                      Notice Broadcasts
                    </div>
                  </div>
                </DashboardCard>

              </div>
            </div>
          )}

          {/* 2. Drilldown Sub-Views based on specific Sidebar Actions */}
          {activeTab === 'mark-attendance' && (
            <div className="space-y-8">
              <div className="p-6 bg-white border border-slate-100 rounded-2xl">
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight mb-2">Mark Active Session</h3>
                <p className="text-xs text-slate-400">Launch attendance sheets for active batches. Selected students update real-time databases.</p>
              </div>
              <TableContainer 
                headers={['Roll Number', 'Student Name', 'Dept', 'Check-in Status', 'Remark Slip']} 
                title="Mark Attendance Worksheet (Phase 1 structure)"
                emptyTitle="Worksheet empty"
                emptyDescription="Select a live batch session to assemble student rows here."
              />
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-8">
              <div className="p-6 bg-white border border-slate-100 rounded-2xl">
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight mb-2">Academic Student Directory</h3>
                <p className="text-xs text-slate-400">Manage, edit, and audit student rosters and roll configurations.</p>
              </div>
              <TableContainer 
                headers={['UID', 'Student Name', 'Dept', 'Cumulative Percentage', 'Portfolio State', 'Action Card']} 
                title="Active Roster Ledger"
                emptyTitle="No registered directory profiles"
                emptyDescription="Real records fetched from Supabase student tables are ready to mount here."
              />
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-indigo-500" />
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight">Academic Grade & Attendance Reports</h3>
              </div>
              <TableContainer 
                headers={['Report Ticket', 'Target Course', 'Class Target', 'Generated On', 'Tally Status']} 
                title="Exportable Audit Sheets"
                emptyTitle="No compiled audits available"
                emptyDescription="Reports and spreadsheet compilation rows will render here after student data links."
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <Settings2 className="w-5 h-5 text-indigo-500" />
                <h3 className="font-display font-bold text-lg text-slate-800 tracking-tight">Faculty Settings</h3>
              </div>
              <div className="border border-dashed border-slate-200 rounded-xl p-6 bg-slate-50/50 flex flex-col items-center justify-center text-center">
                <Lock className="w-8 h-8 text-slate-350 stroke-[1.25] mb-2.5" />
                <h4 className="text-xs font-semibold text-slate-600 mb-1">Configuration Lock active</h4>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  Configuration credentials, system controls, and email triggers remain locked until Supabase integration is completed.
                </p>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

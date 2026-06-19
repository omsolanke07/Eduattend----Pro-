import React from 'react';
import { 
  LayoutDashboard, 
  CalendarDays, 
  UserCircle, 
  FileClock, 
  Settings, 
  LogOut, 
  Users, 
  BarChart3, 
  ClipboardCheck,
  GraduationCap,
  BookOpen,
  School
} from 'lucide-react';

interface SidebarProps {
  role: 'student' | 'teacher';
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ role, activeTab, onTabChange, onLogout }: SidebarProps) {
  // Define items based on role
  const getSidebarItems = () => {
    if (role === 'student') {
      return [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'attendance', name: 'Attendance', icon: CalendarDays },
        { id: 'profile', name: 'Profile', icon: UserCircle },
        { id: 'leave-request', name: 'Leave Request', icon: FileClock },
        { id: 'settings', name: 'Settings', icon: Settings },
      ];
    } else {
      return [
        { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
        { id: 'subjects', name: 'Subjects', icon: BookOpen },
        { id: 'classes', name: 'Classes', icon: School },
        { id: 'students', name: 'Students', icon: Users },
        { id: 'mark-attendance', name: 'Attendance', icon: ClipboardCheck },
        { id: 'reports', name: 'Reports', icon: BarChart3 },
        { id: 'settings', name: 'Settings', icon: Settings },
      ];
    }
  };

  const navItems = getSidebarItems();

  return (
    <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col h-screen fixed top-0 left-0 border-r border-slate-800 z-30 shadow-xl">
      {/* Brand area */}
      <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-inner">
          <GraduationCap className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-sm tracking-tight text-white leading-tight">
            Eduattend Pro
          </h1>
          <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase mt-0.5">
            Attendance Hub
          </p>
        </div>
      </div>

      {/* Role Tag */}
      <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800/30 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Current View</span>
        <span className="text-[10px] bg-indigo-500/25 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-400/20 capitalize font-mono">
          {role}
        </span>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all duration-200 group text-left ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10 border border-indigo-500'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 transition-transform group-hover:scale-105 duration-200 ${
                isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
              }`} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout Action */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all text-left group"
        >
          <LogOut className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

import React from 'react';
import { User, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  title: string;
  role: 'student' | 'teacher';
}

export default function Navbar({ title, role }: NavbarProps) {
  const { profile } = useAuth();
  
  const fullName = profile?.full_name || 'Eduattend User';
  const connectionLabel = profile ? 'Connected' : 'Offline';
  const statusColor = profile ? 'bg-emerald-500' : 'bg-rose-400 animate-pulse';

  return (
    <header className="h-16 border-b border-slate-100 bg-white px-8 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      <div className="flex items-center gap-3">
        <h2 className="font-display font-bold text-lg text-slate-800 tracking-tight capitalize">
          {title.replace('-', ' ')}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Connection Status Flag */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/50">
          <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`}></span>
          <span className="text-[10px] font-mono text-slate-500 font-bold tracking-wider uppercase">{connectionLabel}</span>
        </div>

        {/* Real Notification indicator (empty) */}
        <button className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors relative">
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
        </button>

        {/* User Indicator Block */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-100">
          <div className="hidden md:block text-right">
            <div className="text-xs font-semibold text-slate-800 font-display">{fullName}</div>
            <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{role} account</div>
          </div>
          <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
            {fullName.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}

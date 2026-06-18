import React from 'react';
import { User, Shield, Camera, Award, FileText, Cpu, Compass } from 'lucide-react';

interface ProfileCardProps {
  role: 'student' | 'teacher';
  // Props for the profile fields are empty-ready
  id?: string;
}

export default function ProfileCard({ role, id }: ProfileCardProps) {
  return (
    <div id={id} className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-xs">
      {/* Profile Header Block */}
      <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-slate-100 mb-6">
        {/* Profile Image Area */}
        <div className="relative group">
          <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 relative overflow-hidden transition-all duration-300 group-hover:border-slate-300">
            <User className="w-12 h-12 stroke-[1.25]" />
          </div>
          <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-slate-800 text-white cursor-pointer hover:bg-slate-900 transition-colors shadow-sm">
            <Camera className="w-3.5 h-3.5" />
          </label>
        </div>

        {/* Basic Meta Area */}
        <div className="text-center md:text-left flex-1 space-y-1">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-50 border border-slate-100 text-slate-500">
            <Shield className="w-3 h-3" />
            <span className="capitalize">{role} Profile</span>
          </div>
          <h3 className="font-display font-bold text-xl text-slate-800 tracking-tight">
            [Profile Name Container]
          </h3>
          <p className="text-xs font-mono text-slate-400">
            {role === 'student' ? 'Roll Number: ' : 'Employee ID: '} [ID Container]
          </p>
        </div>
      </div>

      {/* Grid Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Full Name
          </label>
          <div className="w-full h-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center px-4 text-xs font-mono text-slate-400 select-none">
            Name Container (Awaiting API Binding)
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Department
          </label>
          <div className="w-full h-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center px-4 text-xs font-mono text-slate-400 select-none">
            Department Container (Awaiting API Binding)
          </div>
        </div>

        {role === 'student' ? (
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Roll Number
            </label>
            <div className="w-full h-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center px-4 text-xs font-mono text-slate-400 select-none">
              Roll Number Container (Awaiting API Binding)
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Employee ID
            </label>
            <div className="w-full h-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center px-4 text-xs font-mono text-slate-400 select-none">
              Employee ID Container (Awaiting API Binding)
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Account Status
          </label>
          <div className="w-full h-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center px-4 text-xs font-mono text-slate-400 select-none">
            Status Container (Awaiting API Binding)
          </div>
        </div>
      </div>
    </div>
  );
}

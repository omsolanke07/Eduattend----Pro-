import React from 'react';
import { User, Shield, Camera, Award, FileText, Cpu, Compass, Mail, Layers, Landmark, Calendar, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProfileCardProps {
  role: 'student' | 'teacher';
  id?: string;
}

export default function ProfileCard({ role, id }: ProfileCardProps) {
  const { profile } = useAuth();

  // Guard loading states gracefully
  const fullName = profile?.full_name || 'Anonymous User';
  const email = profile?.email || 'N/A';
  const roleLabel = profile?.role || role;

  // Extract student/teacher extensions safely
  const dept = profile?.role === 'student' ? profile.student?.department : profile?.teacher?.department;
  const customId = profile?.role === 'student' ? profile.student?.roll_number : profile?.teacher?.employee_id;
  const academicYear = profile?.role === 'student' ? profile.student?.academic_year : null;

  return (
    <div id={id} className="bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-xs max-w-3xl">
      {/* Profile Header Block */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100 mb-6">
        {/* Profile Image Area */}
        <div className="relative group">
          <div className="w-24 h-24 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-indigo-500 relative overflow-hidden transition-all duration-300 group-hover:border-indigo-300">
            <User className="w-12 h-12 stroke-[1.25]" />
          </div>
          <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-slate-800 text-white cursor-pointer hover:bg-slate-900 transition-colors shadow-sm">
            <Camera className="w-3.5 h-3.5" />
          </label>
        </div>

        {/* Basic Meta Area */}
        <div className="text-center sm:text-left flex-1 space-y-1">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 border border-indigo-100 text-indigo-700">
            <Shield className="w-3 h-3 text-indigo-500" />
            <span className="capitalize">{roleLabel} Profile</span>
          </div>
          <h3 className="font-display font-extrabold text-2xl text-slate-800 tracking-tight mt-1">
            {fullName}
          </h3>
          <p className="text-xs font-mono text-slate-400">
            {profile?.role === 'student' ? 'Roll Number: ' : 'Employee ID: '} 
            <span className="font-bold text-slate-600">{customId || '[Not Configured]'}</span>
          </p>
        </div>
      </div>

      {/* Grid Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Full Name
          </label>
          <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-semibold text-slate-700">
            <User className="w-4 h-4 text-slate-450 mr-2 shrink-0" />
            {fullName}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Email Input
          </label>
          <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-semibold text-slate-700">
            <Mail className="w-4 h-4 text-slate-450 mr-2 shrink-0" />
            {email}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Academic Department
          </label>
          <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-semibold text-slate-700">
            <Landmark className="w-4 h-4 text-slate-450 mr-2 shrink-0" />
            {dept || '[Not Specified]'}
          </div>
        </div>

        {profile?.role === 'student' ? (
          <>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Roll Number
              </label>
              <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-mono font-bold text-slate-700">
                <FileText className="w-4 h-4 text-slate-445 mr-2 shrink-0" />
                {customId || '[Not Configured]'}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Academic Year
              </label>
              <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-semibold text-slate-700">
                <Calendar className="w-4 h-4 text-slate-450 mr-2 shrink-0" />
                {academicYear || '[Not Specified]'}
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
              Employee ID
            </label>
            <div className="w-full h-11 bg-slate-50/50 border border-slate-150 rounded-xl flex items-center px-4 text-xs font-mono font-bold text-slate-700">
              <Compass className="w-4 h-4 text-slate-445 mr-2 shrink-0" />
              {customId || '[Not Configured]'}
            </div>
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Profile Status
          </label>
          <div className="w-full h-11 bg-emerald-50/10 border border-emerald-100 rounded-xl flex items-center px-4 text-xs font-bold text-emerald-600">
            <CheckCircle className="w-4 h-4 text-emerald-500 mr-2 shrink-0" />
            Synchronized with Supabase
          </div>
        </div>
      </div>
    </div>
  );
}

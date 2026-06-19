import React, { useState } from 'react';
import FormContainer from './FormContainer';
import { Mail, Lock, User, GraduationCap, Users, UserPlus, FileSignature, ShieldAlert, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SignupPageProps {
  onSignup: (role: 'student' | 'teacher') => void;
  onNavigateToLogin: () => void;
}

export default function SignupPage({ onSignup, onNavigateToLogin }: SignupPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [dept, setDept] = useState('');
  const [customId, setCustomId] = useState('');
  const [academicYear, setAcademicYear] = useState('');

  const { signUpUser, loading: authLoading, error: authError, setError } = useAuth();
  const [localLoading, setLocalLoading] = useState(false);
  const [localValidationError, setLocalValidationError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLocalValidationError(null);
    setError(null);

    // Initial validations
    if (!fullName.trim()) {
      setLocalValidationError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setLocalValidationError('Please enter your institutional email.');
      return;
    }
    if (!dept.trim()) {
      setLocalValidationError('Please enter your department.');
      return;
    }
    if (!customId.trim()) {
      setLocalValidationError(role === 'student' ? 'Please enter your Roll Number.' : 'Please enter your Employee ID.');
      return;
    }
    if (role === 'student' && !academicYear.trim()) {
      setLocalValidationError('Please select or specify your Academic Year.');
      return;
    }
    if (password.length < 6) {
      setLocalValidationError('Password must be at least 6 characters in length.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalValidationError('Passwords do not match.');
      return;
    }

    setLocalLoading(true);
    const result = await signUpUser(
      {
        email,
        fullName,
        role,
        dept,
        customId,
        academicYear: role === 'student' ? academicYear : undefined,
      },
      confirmPassword,
      password
    );
    setLocalLoading(false);

    if (result.success) {
      onSignup(role);
    }
  };

  const isPending = localLoading || authLoading;
  const activeError = localValidationError || authError;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
            <UserPlus className="w-6 h-6" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 font-display tracking-tight">
          Create Academic Account
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400 max-w-sm mx-auto">
          Enroll into Eduattend Pro to setup your authentication and database profile automatically.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <FormContainer onSubmit={handleSubmit}>
          {/* Role Selection Tabs */}
          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
              Choose Your Role
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl border border-slate-200/50">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setRole('student');
                  setLocalValidationError(null);
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  role === 'student'
                    ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/30'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Student Portal</span>
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setRole('teacher');
                  setLocalValidationError(null);
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  role === 'teacher'
                    ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/30'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Teacher Portal</span>
              </button>
            </div>
          </div>

          {/* Validation/Database Alerts display */}
          {activeError && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Setup Alert</p>
                <p className="text-rose-650 mt-0.5 whitespace-pre-line">{activeError}</p>
              </div>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Full Name
            </label>
            <div className="relative rounded-md shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="h-4.5 w-4.5 stroke-[1.75]" />
              </div>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                disabled={isPending}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Firstname Lastname"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Institution Email
            </label>
            <div className="relative rounded-md shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-4.5 w-4.5 stroke-[1.75]" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                disabled={isPending}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>
          </div>

          {/* Dynamic Academic inputs row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="dept" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Department
              </label>
              <input
                id="dept"
                type="text"
                required
                disabled={isPending}
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                placeholder="e.g. CS / EE / ME"
                className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>

            <div>
              <label htmlFor="customId" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                {role === 'student' ? 'Roll Number' : 'Employee ID'}
              </label>
              <input
                id="customId"
                type="text"
                required
                disabled={isPending}
                value={customId}
                onChange={(e) => setCustomId(e.target.value)}
                placeholder={role === 'student' ? '18CS042' : 'EMP382'}
                className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>
          </div>

          {/* Conditionally render Academic Year specifically for Student Role */}
          {role === 'student' && (
            <div>
              <label htmlFor="academicYear" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Academic Year
              </label>
              <select
                id="academicYear"
                required
                disabled={isPending}
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="block w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:bg-slate-50 disabled:text-slate-450"
              >
                <option value="">-- Select Year --</option>
                <option value="1st Year">1st Year (Freshman)</option>
                <option value="2nd Year">2nd Year (Sophomore)</option>
                <option value="3rd Year">3rd Year (Junior)</option>
                <option value="4th Year">4th Year (Senior)</option>
              </select>
            </div>
          )}

          {/* Double-password fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4.5 w-4.5 stroke-[1.75]" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  disabled={isPending}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Confirm Password
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4.5 w-4.5 stroke-[1.75]" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  disabled={isPending}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
                />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-slate-400 mt-2">
            <ShieldAlert className="w-4 h-4 text-slate-300 mt-0.5 shrink-0" />
            <p>Registration creates a credentials record in Supabase Auth, then provisions additional meta records dynamically.</p>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full flex justify-center items-center gap-2 px-4 py-3 border border-transparent rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 shadow-sm transition-all duration-150 cursor-pointer disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileSignature className="w-4 h-4" />
              )}
              <span>{isPending ? 'Provisions profiles...' : 'Register & Enter Portal'}</span>
            </button>
          </div>
        </FormContainer>

        <div className="mt-6 text-center select-none">
          <p className="text-xs text-slate-400">
            Already have an account?{' '}
            <button
              onClick={onNavigateToLogin}
              disabled={isPending}
              className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors focus:outline-none disabled:text-slate-400"
            >
              Login instead
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

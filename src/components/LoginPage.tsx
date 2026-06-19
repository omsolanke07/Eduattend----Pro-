import React, { useState } from 'react';
import FormContainer from './FormContainer';
import { Mail, Lock, LogIn, User, GraduationCap, Users, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onLogin: (role: 'student' | 'teacher') => void;
  onNavigateToSignup: () => void;
}

export default function LoginPage({ onLogin, onNavigateToSignup }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const { signInUser, loading: authLoading, error: authError, setError } = useAuth();
  const [localLoading, setLocalLoading] = useState(false);
  const [errorMessage, setLocalError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLocalError(null);
    setError(null);
    setLocalLoading(true);

    const result = await signInUser(email, role, password);
    setLocalLoading(false);

    if (result.success) {
      onLogin(role);
    } else {
      setLocalError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  const isPending = localLoading || authLoading;
  const activeError = errorMessage || authError;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 font-display tracking-tight">
          Eduattend Pro Login
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400 max-w-sm mx-auto">
          Eduattend Pro Portal. Enter your credentials to view your academic dashboard.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <FormContainer onSubmit={handleSubmit}>
          {/* Role Selection Tabs */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
              Select Profile Portal
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl border border-slate-200/50">
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setRole('student');
                  setLocalError(null);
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
                  setLocalError(null);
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

          {/* Error Banner */}
          {activeError && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">Authentication Alert</p>
                <p className="text-rose-600 mt-0.5">{activeError}</p>
              </div>
            </div>
          )}

          {/* Email input */}
          <div>
            <label htmlFor="email" className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative rounded-md shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-4.5 w-4.5 stroke-[1.75]" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={isPending}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>
          </div>

          {/* Password Input */}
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
                autoComplete="current-password"
                required
                disabled={isPending}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all bg-white disabled:bg-slate-50 disabled:text-slate-450"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                disabled={isPending}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500/20 border-slate-300 rounded-lg"
              />
              <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-400">
                Remember me
              </label>
            </div>

            <div className="text-xs">
              <a href="#" className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors">
                Forgot password?
              </a>
            </div>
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
                <LogIn className="w-4 h-4" />
              )}
              <span>{isPending ? 'Verifying Session...' : `Enter ${role === 'student' ? 'Student' : 'Teacher'} Portal`}</span>
            </button>
          </div>
        </FormContainer>

        <div className="mt-6 text-center select-none">
          <p className="text-xs text-slate-400">
            Don't have an account?{' '}
            <button
              onClick={onNavigateToSignup}
              disabled={isPending}
              className="font-bold text-indigo-600 hover:text-indigo-500 transition-colors focus:outline-none disabled:text-slate-400"
            >
              Sign up now
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

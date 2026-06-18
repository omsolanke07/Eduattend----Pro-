import React, { useState } from 'react';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import StudentPortal from './components/StudentPortal';
import TeacherPortal from './components/TeacherPortal';

type AppViewState = 'login' | 'signup' | 'student' | 'teacher';

export default function App() {
  const [view, setView] = useState<AppViewState>('login');

  const handleLogin = (selectedRole: 'student' | 'teacher') => {
    setView(selectedRole);
  };

  const handleSignup = (selectedRole: 'student' | 'teacher') => {
    setView(selectedRole);
  };

  const handleLogout = () => {
    setView('login');
  };

  return (
    <div className="min-h-screen text-slate-800 antialiased font-sans transition-all selection:bg-indigo-500/20 selection:text-indigo-900">
      {view === 'login' && (
        <LoginPage 
          onLogin={handleLogin} 
          onNavigateToSignup={() => setView('signup')} 
        />
      )}

      {view === 'signup' && (
        <SignupPage 
          onSignup={handleSignup} 
          onNavigateToLogin={() => setView('login')} 
        />
      )}

      {view === 'student' && (
        <StudentPortal onLogout={handleLogout} />
      )}

      {view === 'teacher' && (
        <TeacherPortal onLogout={handleLogout} />
      )}
    </div>
  );
}

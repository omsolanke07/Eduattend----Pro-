import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import StudentPortal from './components/StudentPortal';
import TeacherPortal from './components/TeacherPortal';
import { useAuth } from './context/AuthContext';
import { Loader2, Database, AlertTriangle, KeyRound, Copy, Check } from 'lucide-react';
import { testSupabaseConnection } from './lib/supabase';

export default function App() {
  const { user, profile, loading: authLoading, signOutUser } = useAuth();
  const [viewOverride, setViewOverride] = useState<'login' | 'signup' | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Run connection status verification on startup
    console.log('[Eduattend Pro] Initializing Supabase Connection...');
    testSupabaseConnection().then((result) => {
      if (result.success) {
        console.log(`%c[Supabase Connect] Active: ${result.message}`, 'color: #10b981; font-weight: bold;');
      } else {
        console.warn(`%c[Supabase Connect] Alert: ${result.message}`, 'color: #f59e0b; font-weight: bold;');
      }
    });
  }, []);

  // Logout handler
  const handleLogout = async () => {
    await signOutUser();
    setViewOverride('login');
  };

  const sqlSchemaCode = `-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create students table
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.profiles(auth_user_id) ON DELETE CASCADE UNIQUE,
    roll_number TEXT NOT NULL UNIQUE,
    department TEXT NOT NULL,
    academic_year TEXT NOT NULL
);

-- 3. Create teachers table
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES public.profiles(auth_user_id) ON DELETE CASCADE UNIQUE,
    employee_id TEXT NOT NULL UNIQUE,
    department TEXT NOT NULL
);

-- 4. Create subjects table
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    department TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Create classes table
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID REFERENCES public.teachers(profile_id) ON DELETE SET NULL,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    semester TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Create attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.students(profile_id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    marked_by UUID REFERENCES public.profiles(auth_user_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (student_id, class_id, date)
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- Setup RLS Policies
CREATE POLICY "Allow read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow profile owner insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = auth_user_id OR auth.uid() IS NULL);
CREATE POLICY "Allow profile owner update" ON public.profiles FOR UPDATE USING (auth.uid() = auth_user_id);

CREATE POLICY "Allow read students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Allow student owner insert" ON public.students FOR INSERT WITH CHECK (auth.uid() = profile_id OR auth.uid() IS NULL);
CREATE POLICY "Allow student owner update" ON public.students FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Allow read teachers" ON public.teachers FOR SELECT USING (true);
CREATE POLICY "Allow teacher owner insert" ON public.teachers FOR INSERT WITH CHECK (auth.uid() = profile_id OR auth.uid() IS NULL);
CREATE POLICY "Allow teacher owner update" ON public.teachers FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Allow read subjects" ON public.subjects FOR SELECT USING (true);
CREATE POLICY "Allow teachers manage subjects" ON public.subjects FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.auth_user_id = auth.uid() AND profiles.role = 'teacher')
);

CREATE POLICY "Allow read classes" ON public.classes FOR SELECT USING (true);
CREATE POLICY "Allow teachers manage classes" ON public.classes FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.auth_user_id = auth.uid() AND profiles.role = 'teacher')
);

CREATE POLICY "Allow read attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow teachers log attendance" ON public.attendance FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.auth_user_id = auth.uid() AND profiles.role = 'teacher')
);

-- Create Indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_profiles_auth_user_id ON public.profiles(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_students_roll_number ON public.students(roll_number);
CREATE INDEX IF NOT EXISTS idx_teachers_employee_id ON public.teachers(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON public.attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_class_id ON public.attendance(class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON public.attendance(date);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON public.classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_subject_id ON public.classes(subject_id);

-- Create views for statistics
CREATE OR REPLACE VIEW public.student_attendance_stats AS
SELECT 
    s.profile_id AS student_profile_id,
    p.full_name AS student_name,
    s.roll_number,
    s.department,
    s.academic_year,
    COUNT(a.id) AS total_sessions,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_sessions,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_sessions,
    SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_sessions,
    SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) AS excused_sessions,
    CASE 
        WHEN COUNT(a.id) = 0 THEN 100.0
        ELSE ROUND((SUM(CASE WHEN a.status IN ('present', 'late', 'excused') THEN 1 ELSE 0 END)::numeric / COUNT(a.id)::numeric) * 100, 2)
    END AS attendance_percentage
FROM public.students s
JOIN public.profiles p ON s.profile_id = p.auth_user_id
LEFT JOIN public.attendance a ON s.profile_id = a.student_id
GROUP BY s.profile_id, p.full_name, s.roll_number, s.department, s.academic_year;

CREATE OR REPLACE VIEW public.class_attendance_stats AS
SELECT 
    c.id AS class_id,
    c.name AS class_name,
    sub.name AS subject_name,
    sub.code AS subject_code,
    t_prof.full_name AS teacher_name,
    COUNT(a.id) AS total_marked,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS total_present,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS total_absent,
    CASE 
        WHEN COUNT(a.id) = 0 THEN 100.0
        ELSE ROUND((SUM(CASE WHEN a.status IN ('present', 'late', 'excused') THEN 1 ELSE 0 END)::numeric / COUNT(a.id)::numeric) * 100, 2)
    END AS class_attendance_percentage
FROM public.classes c
JOIN public.subjects sub ON c.subject_id = sub.id
LEFT JOIN public.teachers t ON c.teacher_id = t.profile_id
LEFT JOIN public.profiles t_prof ON t.profile_id = t_prof.auth_user_id
LEFT JOIN public.attendance a ON c.id = a.class_id
GROUP BY c.id, c.name, sub.name, sub.code, t_prof.full_name;

-- Create Trigger for real-time profile creation from user metadata (Signups)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
DECLARE
    v_role TEXT;
    v_full_name TEXT;
    v_dept TEXT;
    v_custom_id TEXT;
    v_academic_year TEXT;
BEGIN
    v_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
    v_full_name := COALESCE(new.raw_user_meta_data->>'full_name', 'EduAttend User');
    v_dept := COALESCE(new.raw_user_meta_data->>'dept', 'Computer Science');
    v_custom_id := COALESCE(
        new.raw_user_meta_data->>'customId', 
        CASE 
            WHEN v_role = 'student' THEN 'STU-' || substring(new.id::text from 1 for 8)
            ELSE 'TCH-' || substring(new.id::text from 1 for 8)
        END
    );
    v_academic_year := COALESCE(new.raw_user_meta_data->>'academicYear', 'First Year');

    -- Insert profile
    INSERT INTO public.profiles (id, auth_user_id, full_name, email, role)
    VALUES (
        new.id,
        new.id,
        v_full_name,
        new.email,
        v_role
    )
    ON CONFLICT (auth_user_id) DO UPDATE
    SET 
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        role = EXCLUDED.role;

    -- Insert specific role entry
    IF v_role = 'student' THEN
        INSERT INTO public.students (profile_id, roll_number, department, academic_year)
        VALUES (
            new.id,
            v_custom_id,
            v_dept,
            v_academic_year
        )
        ON CONFLICT (profile_id) DO UPDATE
        SET 
            roll_number = EXCLUDED.roll_number,
            department = EXCLUDED.department,
            academic_year = EXCLUDED.academic_year;
    ELSE
        INSERT INTO public.teachers (profile_id, employee_id, department)
        VALUES (
            new.id,
            v_custom_id,
            v_dept
        )
        ON CONFLICT (profile_id) DO UPDATE
        SET 
            employee_id = EXCLUDED.employee_id,
            department = EXCLUDED.department;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_new_auth_user ON auth.users;
CREATE TRIGGER trigger_new_auth_user
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();`;

  const copySqlToClipboard = () => {
    navigator.clipboard.writeText(sqlSchemaCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // If initial auth session is still decoding, display a high-fidelity visual loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto" />
          <h3 className="font-display font-semibold text-slate-800 text-sm tracking-tight">Syncing Educational Sessions</h3>
          <p className="text-xs text-slate-400 font-mono">Securing cryptographic handshake...</p>
        </div>
      </div>
    );
  }

  // Session routing determinations
  if (user) {
    // If authenticated in Supabase Auth, but no metadata profile exists yet, notice the user to setup tables
    if (!profile) {
      return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center py-12 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40"></div>
          
          <div className="max-w-2xl w-full bg-white border border-slate-200/65 rounded-2xl p-8 relative z-10 shadow-lg shadow-slate-100 space-y-6">
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500">
                <Database className="w-6 h-6 animate-pulse" />
              </div>
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-display font-extrabold text-xl text-slate-900 tracking-tight">Supabase Schema Missing</h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                Your authentication succeeded with Supabase Auth, but our client application could not query your user profile. This means the <code className="bg-slate-100 text-indigo-600 px-1 py-0.5 rounded text-[10px] font-mono">profiles</code> table has not been initialized yet.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2.5 text-[11px] text-slate-600 leading-normal">
              <p className="font-bold text-slate-700 flex items-center gap-1.5 font-sans">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Action Required:
              </p>
              <p>Please log in to your Supabase Dashboard, open the SQL Editor, and execute the schema creation statements to support custom profile data rows.</p>
            </div>

            {/* SQL Snippet container */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider font-mono">Database Setup SQL</span>
                <button
                  onClick={copySqlToClipboard}
                  className="inline-flex items-center gap-1 text-[10px] text-indigo-600 font-bold bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Schema Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-slate-900 text-slate-200 font-mono text-[10px] rounded-xl overflow-x-auto max-h-56 leading-relaxed select-all">
                {sqlSchemaCode}
              </pre>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <button
                onClick={async () => {
                  window.location.reload();
                }}
                className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
              >
                Reload App Session
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 bg-white hover:bg-slate-50 transition-colors"
              >
                Log Out Credentials
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Direct verified users specifically to their authorized portal layouts
    if (profile.role === 'student') {
      return (
        <div className="min-h-screen text-slate-800 antialiased font-sans transition-all">
          <StudentPortal onLogout={handleLogout} />
        </div>
      );
    } else if (profile.role === 'teacher') {
      return (
        <div className="min-h-screen text-slate-800 antialiased font-sans transition-all">
          <TeacherPortal onLogout={handleLogout} />
        </div>
      );
    }
  }

  // Pathing for anonymous / non-logged-in visitors
  const currentActiveView = viewOverride || 'login';

  return (
    <div className="min-h-screen text-slate-800 antialiased font-sans transition-all selection:bg-indigo-500/20 selection:text-indigo-900">
      {currentActiveView === 'login' ? (
        <LoginPage 
          onLogin={() => {
            // Success shifts automatically via auth flow triggers, but we can set view as backup
            setViewOverride(null);
          }} 
          onNavigateToSignup={() => setViewOverride('signup')} 
        />
      ) : (
        <SignupPage 
          onSignup={() => {
            // Auto redirects via auth state hook updates
            setViewOverride(null);
          }} 
          onNavigateToLogin={() => setViewOverride('login')} 
        />
      )}
    </div>
  );
}

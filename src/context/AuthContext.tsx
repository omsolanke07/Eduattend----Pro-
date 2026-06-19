import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  setError: (err: string | null) => void;
  signUpUser: (params: {
    email: string;
    fullName: string;
    role: UserRole;
    dept: string;
    customId: string; // Roll number or Employee ID
    academicYear?: string; // Only for student
  }, passwordConfirm: string, passwordRequired: string) => Promise<{ success: boolean; error?: string }>;
  signInUser: (email: string, roleInput: UserRole, passwordRequired: string) => Promise<{ success: boolean; error?: string }>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isProcessingAuth = useRef(false);

  // Helper to load profile data based on direct DB query with detailed diagnostic logs
  const loadProfile = async (userId: string, userEmail: string): Promise<UserProfile | null> => {
    console.log(`%c[AuthContext DB Query] 🔍 Fetching database profiles for auth_user_id: ${userId} (Email: ${userEmail})`, 'color: #3b82f6; font-weight: bold;');
    try {
      // 1. Fetch from profiles table using auth_user_id (with fallback to id for maximum resiliency)
      let { data: profileRow, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_user_id', userId)
        .maybeSingle();

      if (pError || !profileRow) {
        console.warn(`%c[AuthContext DB Query] ⚠️ Profiles lookup by auth_user_id returned null/error: ${pError?.message || 'Empty Row'}. Checking key fallback...`, 'color: #f59e0b;');
        const { data: fallbackRow, error: fError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();
        if (fallbackRow) {
          console.log('%c[AuthContext DB Query] ✅ Fallback lookup by id succeeded!', 'color: #10b981;', fallbackRow);
          profileRow = fallbackRow;
          pError = null;
        } else {
          console.error('%c[AuthContext DB Query] ❌ Both key lookups failed inside profiles schema. Error:', 'color: #ef4444;', pError || fError);
          if (pError?.message?.includes('relation "profiles" does not exist') || fError?.message?.includes('relation "profiles" does not exist')) {
            setError('Supabase tables have not been created yet. Please run the SQL schema script provided on your Supabase dashboard.');
          }
          return null;
        }
      }

      console.log('%c[AuthContext DB Query] 📄 Baseline profiles row loaded:', 'color: #8b5cf6;', profileRow);

      const activeProfile: UserProfile = {
        id: profileRow.id,
        role: profileRow.role as UserRole,
        full_name: profileRow.full_name,
        email: profileRow.email || userEmail,
        created_at: profileRow.created_at,
        student: null,
        teacher: null,
      };

      // 2. Fetch specialized info depending on the validated role, using profile_id = auth_user_id or fallback id
      const profileIdKey = profileRow.auth_user_id || profileRow.id;

      if (activeProfile.role === 'student') {
        console.log(`%c[AuthContext DB Query] 🎓 Role: STUDENT. Querying metadata for profile_id: ${profileIdKey}`, 'color: #6366f1;');
        const { data: studentRow, error: sError } = await supabase
          .from('students')
          .select('*')
          .eq('profile_id', profileIdKey)
          .maybeSingle();

        if (sError) {
          console.error('%c[AuthContext DB Query] ❌ Error querying student extra table:', 'color: #ef4444;', sError);
        } else if (studentRow) {
          console.log('%c[AuthContext DB Query] ✅ Loaded student details row:', 'color: #10b981;', studentRow);
          activeProfile.student = {
            id: studentRow.id,
            profile_id: studentRow.profile_id,
            roll_number: studentRow.roll_number,
            department: studentRow.department,
            academic_year: studentRow.academic_year || '',
          };
        } else {
          console.warn('%c[AuthContext DB Query] ⚠️ Warning: No students row matches student role.', 'color: #f59e0b;');
        }
      } else if (activeProfile.role === 'teacher') {
        console.log(`%c[AuthContext DB Query] 🏫 Role: TEACHER. Querying metadata for profile_id: ${profileIdKey}`, 'color: #d946ef;');
        const { data: teacherRow, error: tError } = await supabase
          .from('teachers')
          .select('*')
          .eq('profile_id', profileIdKey)
          .maybeSingle();

        if (tError) {
          console.error('%c[AuthContext DB Query] ❌ Error querying teacher extra table:', 'color: #ef4444;', tError);
        } else if (teacherRow) {
          console.log('%c[AuthContext DB Query] ✅ Loaded teacher details row:', 'color: #10b981;', teacherRow);
          activeProfile.teacher = {
            id: teacherRow.id,
            profile_id: teacherRow.profile_id,
            employee_id: teacherRow.employee_id,
            department: teacherRow.department,
          };
        } else {
          console.warn('%c[AuthContext DB Query] ⚠️ Warning: No teachers row matches teacher role.', 'color: #f59e0b;');
        }
      }

      console.log('%c[AuthContext DB Query] 🎉 Compiled user profile successfully:', 'color: #10b981; font-weight: bold;', activeProfile);
      return activeProfile;
    } catch (err) {
      console.error('%c[AuthContext DB Query] ❌ Threw unexpected database mapping error:', 'color: #ef4444;', err);
      return null;
    }
  };

  const refreshProfile = async () => {
    if (user) {
      const updated = await loadProfile(user.id, user.email || '');
      if (updated) {
        setProfile(updated);
      }
    }
  };

  // Synchronize on authentication state changes
  useEffect(() => {
    let mounted = true;

    console.log('%c[AuthContext Init] ⚡ Registering authentication state listeners...', 'color: #14b8a6; font-weight: bold;');

    // Get current session initially
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return;
      
      console.log('%c[AuthContext Init] 🌐 Fetched initial local session:', 'color: #14b8a6;', initialSession);
      
      setSession(initialSession);
      setUser(initialSession?.user ?? null);

      if (initialSession?.user) {
        setLoading(true);
        console.log('%c[AuthContext Init] 🔑 Found stored credentials session.', 'color: #14b8a6;', initialSession.user);
        loadProfile(initialSession.user.id, initialSession.user.email ?? '')
          .then((p) => {
            if (mounted) {
              setProfile(p);
              setLoading(false);
            }
          })
          .catch((err) => {
            console.error('Session initialization profile mapping warning:', err);
            if (mounted) setLoading(false);
          });
      } else {
        setLoading(false);
      }
    });

    // Listen for shifts/actions
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!mounted) return;

      console.log(`%c[AuthStateChanged Event] 🔔 Supabase fired event: ${event}. Session Active: ${!!currentSession}`, 'color: #f59e0b; font-weight: bold;');

      // If we are actively processing auth inside signUpUser or signInUser, bypass automatic routing changes here
      if (isProcessingAuth.current) {
        console.log('%c[AuthStateChanged Event] 🛡️ Bypassed event callback since isProcessingAuth is active.', 'color: #10b981;');
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        return;
      }

      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        setLoading(true); // Put into active loading state while looking up details
        console.log('%c[AuthStateChanged Event] ⚡ Reading updated profile parameters...', 'color: #f59e0b;', currentSession.user.id);
        const p = await loadProfile(currentSession.user.id, currentSession.user.email ?? '');
        if (mounted) {
          setProfile(p);
          setLoading(false);
        }
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Registration handler with precise error handling & signout rollbacks
  const signUpUser = async (
    params: {
      email: string;
      fullName: string;
      role: UserRole;
      dept: string;
      customId: string;
      academicYear?: string;
    },
    passwordConfirm: string,
    passwordRequired: string
  ): Promise<{ success: boolean; error?: string }> => {
    setError(null);
    console.log(`%c[Signup Action] 🚀 Initiating registration sequence for: ${params.email}`, 'color: #2563eb; font-weight: bold;');
    try {
      if (passwordRequired !== passwordConfirm) {
        return { success: false, error: 'Passwords do not match.' };
      }

      if (passwordRequired.length < 6) {
        return { success: false, error: 'Password must be at least 6 characters in length.' };
      }

      isProcessingAuth.current = true;
      setLoading(true);

      // Step 1: Trigger Auth SignUp
      const { data: authData, error: signupError } = await supabase.auth.signUp({
        email: params.email,
        password: passwordRequired,
        options: {
          data: {
            full_name: params.fullName,
            role: params.role,
          },
        },
      });

      console.log('%c[Signup Response] 📥 Supabase signUp raw payload response:', 'color: #2563eb;', { authData, signupError });

      if (signupError) {
        throw signupError;
      }

      const verifiedUser = authData.user;
      if (!verifiedUser) {
        return { success: false, error: 'Registration succeeded, but no authenticated session could be established.' };
      }

      // Step 2: Write basic Profile details (attaching auth_user_id and id to mirror verifiedUser.id, using upsert)
      const { error: profileInsError } = await supabase.from('profiles').upsert([
        {
          id: verifiedUser.id,
          auth_user_id: verifiedUser.id,
          role: params.role,
          full_name: params.fullName,
          email: params.email,
        },
      ]);

      if (profileInsError) {
        console.error('Profiles record insertion error:', profileInsError);
        // Clean session to avoid broken logins
        await supabase.auth.signOut();
        
        let customMessage = profileInsError.message;
        if (profileInsError.message.includes('relation "profiles" does not exist')) {
          customMessage = 'The "profiles" relation does not exist yet. Please execute the SQL script in your Supabase Editor to configure tables.';
        }
        return { success: false, error: `Auth signed-up, but Table Profiles registration failed: ${customMessage}` };
      }

      // Step 3: Write respective Student/Teacher entry schemas linked by profile_id using upsert
      if (params.role === 'student') {
        const { error: studentInsError } = await supabase.from('students').upsert([
          {
            profile_id: verifiedUser.id,
            roll_number: params.customId,
            department: params.dept,
            academic_year: params.academicYear || '',
          },
        ]);

        if (studentInsError) {
          console.error('Student table insertion error. Initiating row cleanup to rollback:', studentInsError);
          // Rollback profiles insertion to prevent data inconsistency
          await supabase.from('profiles').delete().eq('auth_user_id', verifiedUser.id);
          await supabase.from('profiles').delete().eq('id', verifiedUser.id);
          await supabase.auth.signOut();
          return { success: false, error: `Student parameter setup error, profile rolled back: ${studentInsError.message}` };
        }
      } else {
        const { error: teacherInsError } = await supabase.from('teachers').upsert([
          {
            profile_id: verifiedUser.id,
            employee_id: params.customId,
            department: params.dept,
          },
        ]);

        if (teacherInsError) {
          console.error('Teacher table insertion error. Initiating row cleanup to rollback:', teacherInsError);
          // Rollback profiles insertion to prevent data inconsistency
          await supabase.from('profiles').delete().eq('auth_user_id', verifiedUser.id);
          await supabase.from('profiles').delete().eq('id', verifiedUser.id);
          await supabase.auth.signOut();
          return { success: false, error: `Teacher parameter setup error, profile rolled back: ${teacherInsError.message}` };
        }
      }

      // Auto-fetch loaded profile details
      const freshProfile = await loadProfile(verifiedUser.id, params.email);
      setProfile(freshProfile);

      return { success: true };
    } catch (err: any) {
      console.error('Registration processing failed:', err);
      let msg = err.message || String(err);
      
      // Handle the common email rate limit exceeded error nicely with instructions
      if (msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('rate_limit')) {
        msg = 'Registration rate limit exceeded. Supabase limits sign-ups to prevent spam. Please wait a minute before trying again, or go to your Supabase Dashboard -> Project Settings -> Auth -> Security -> "Rate Limits" and increase or disable the signup/email confirmation rate limit.';
      }

      setError(msg);
      return { success: false, error: msg };
    } finally {
      isProcessingAuth.current = false;
      setLoading(false);
    }
  };

  // Sign In Handler with detailed logger indicators
  const signInUser = async (
    email: string,
    roleInput: UserRole,
    passwordRequired: string
  ): Promise<{ success: boolean; error?: string }> => {
    setError(null);
    console.log(`%c[Login Attempt] 🔑 Starting login verification for email: ${email}, expected portal: ${roleInput}`, 'color: #059669; font-weight: bold;');
    try {
      isProcessingAuth.current = true;
      setLoading(true);

      const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password: passwordRequired,
      });

      console.log('%c[Login Response] 📥 Supabase signInWithPassword raw payload response:', 'color: #059669;', { authData, loginError });

      if (loginError) {
        console.error('%c[Login Response] ❌ Supabase returned auth error:', 'color: #ef4444;', loginError);
        let errorMsg = loginError.message;
        
        // Gracefully trap Email unconfirmed issues
        if (loginError.message.includes('Email not confirmed') || loginError.message.toLowerCase().includes('unconfirmed')) {
          errorMsg = 'Institutional email confirmation is pending. Please check your inbox for the validation email from Supabase, or go to your Supabase Auth Providers setting and disable "Confirm Email" selection.';
        }
        
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }

      const activeUser = authData.user;
      if (!activeUser) {
        console.error('%c[Login Response] ❌ No user row received back despite null error context', 'color: #ef4444;');
        return { success: false, error: 'Credentials verified, but no active session session could be initiated.' };
      }

      console.log(`%c[Login Session] ✅ Local authentication created for UID: ${activeUser.id}. Querying custom profiles database next.`, 'color: #059669;');

      // Load Profile & Ensure Role Matches
      const activeP = await loadProfile(activeUser.id, email);
      
      console.log('%c[Login Profile Fetch] Loaded state record:', 'color: #059669;', activeP);

      if (activeP) {
        console.log(`%c[Redirect Decision] User Db Role matches '${activeP.role}'. Expected Portal role input was '${roleInput}'`, 'color: #059669; font-weight: bold;');
        if (activeP.role !== roleInput) {
          console.warn(`%c[Redirect Mismatch] 🚫 Role checks do NOT align: ${activeP.role} !== ${roleInput}. Revoking session now...`, 'color: #ef4444; font-weight: bold;');
          // Sign out if role mismatch to keep gateways strictly bounded!
          await supabase.auth.signOut();
          const mismatchError = `Access Denied: Account is configured inside the database as a ${activeP.role.toUpperCase()}, but you've attempted to log in using the ${roleInput.toUpperCase()} form.`;
          setError(mismatchError);
          return { success: false, error: mismatchError };
        }
        console.log(`%c[Redirect Decision] ✅ Valid login. Moving successfully into ${roleInput.toUpperCase()} Portal dashboard display.`, 'color: #10b981; font-weight: bold;');
      } else {
        console.warn('%c[Login Profile Warning] Session created ok, but no profiles/student/teacher DB custom record was found.', 'color: #f59e0b;');
      }

      setProfile(activeP);
      return { success: true };
    } catch (err: any) {
      console.error('%c[Login Catch] Unhandled signin failure trace:', 'color: #ef4444;', err);
      const msg = err.message || String(err);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      isProcessingAuth.current = false;
      setLoading(false);
    }
  };

  // Logout handler
  const signOutUser = async () => {
    try {
      console.log('%c[Sign Out Action] 🚪 Logging out current session credentials...', 'color: #4b5563;');
      isProcessingAuth.current = false;
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      setError(null);
    } catch (e) {
      console.error('Sign Out failed:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        error,
        setError,
        signUpUser,
        signInUser,
        signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be executed inside an AuthProvider scope.');
  }
  return context;
}

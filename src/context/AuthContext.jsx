import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { sanitizeText } from '../utils/validators';

const AuthContext = createContext(null);
const DEMO_SESSION_KEY = 'campusconnect_demo_user_v1';
const DEMO_ACCOUNTS_KEY = 'campusconnect_demo_accounts_v1';

function createDefaultProfile(overrides = {}) {
  return {
    id: overrides.id || 'demo-student-id',
    email: overrides.email || 'student@campusconnect.demo',
    fullName: overrides.fullName || 'Aarav Sharma (Demo)',
    college: overrides.college ?? 'Sample Institute of Technology',
    degree: overrides.degree ?? 'B.Tech',
    branch: overrides.branch ?? 'Computer Science & Engineering',
    gradYear: overrides.gradYear ?? '2026',
    currentYear: overrides.currentYear ?? '3rd Year',
    targetRole: overrides.targetRole || 'Frontend Developer',
    experienceLevel: overrides.experienceLevel || 'Beginner',
    interests: Array.isArray(overrides.interests)
      ? overrides.interests
      : ['Web Development', 'Cloud & AI'],
    skills: Array.isArray(overrides.skills)
      ? overrides.skills
      : ['JavaScript', 'React', 'HTML/CSS', 'Git'],
    bio:
      overrides.bio ??
      'Engineering student preparing for software internships and fresher roles.',
    linkedinUrl: overrides.linkedinUrl || '',
    githubUrl: overrides.githubUrl || '',
    portfolioUrl: overrides.portfolioUrl || '',
    role: overrides.role || 'student',
    isDemo: overrides.isDemo ?? true,
  };
}

function mapAuthError(error) {
  const msg = error?.message || '';
  if (/already registered|already exists/i.test(msg)) {
    return 'An account with this email already exists. Please sign in or reset your password.';
  }
  if (/invalid login credentials/i.test(msg)) {
    return 'Incorrect email or password. Please double-check and try again.';
  }
  if (/email not confirmed/i.test(msg)) {
    return 'Please verify your email address using the link sent to your inbox before signing in.';
  }
  if (/rate limit|too many requests/i.test(msg)) {
    return 'Too many attempts right now. Please wait a minute and try again.';
  }
  return msg || 'Authentication failed. Please try again.';
}

async function hashDemoPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (window.crypto?.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `${salt}:${password}`;
}

function readDemoAccounts() {
  try {
    const raw = window.localStorage.getItem(DEMO_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeDemoAccounts(accounts) {
  try {
    window.localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwordRecoveryMode, setPasswordRecoveryMode] = useState(false);

  const loadSupabaseProfile = useCallback(async (authUser) => {
    if (!supabase || !authUser) return null;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    const meta = authUser.user_metadata || {};

    return createDefaultProfile({
      id: authUser.id,
      email: authUser.email,
      fullName: data?.full_name || meta.full_name || 'Student',
      college: data?.college ?? meta.college ?? '',
      degree: data?.degree ?? meta.degree ?? '',
      branch: data?.branch ?? meta.branch ?? '',
      gradYear: data?.grad_year
        ? String(data.grad_year)
        : meta.grad_year
          ? String(meta.grad_year)
          : '',
      currentYear: data?.current_year ?? meta.current_year ?? '',
      targetRole: data?.target_role || meta.target_role || 'Frontend Developer',
      experienceLevel: data?.experience_level || 'Beginner',
      interests: Array.isArray(data?.interests) ? data.interests : [],
      skills: Array.isArray(data?.skills) ? data.skills : [],
      bio: data?.bio || '',
      linkedinUrl: data?.linkedin_url || '',
      githubUrl: data?.github_url || '',
      portfolioUrl: data?.portfolio_url || '',
      role: data?.role || 'student',
      isDemo: false,
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      if (isSupabaseConfigured && supabase) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (mounted && session?.user) {
            setUser(session.user);
            const prof = await loadSupabaseProfile(session.user);
            if (mounted) setProfile(prof);
          }
        } catch {
          // Remain logged out on session read error
        } finally {
          if (mounted) setLoading(false);
        }

        const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (!mounted) return;
          if (event === 'PASSWORD_RECOVERY') {
            setPasswordRecoveryMode(true);
          }
          if (session?.user) {
            setUser(session.user);
            const prof = await loadSupabaseProfile(session.user);
            if (mounted) setProfile(prof);
          } else {
            setUser(null);
            setProfile(null);
          }
        });

        return () => {
          mounted = false;
          listener.subscription.unsubscribe();
        };
      }

      // Restore Demo Mode session
      try {
        const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw);
          setUser({ id: parsed.id, email: parsed.email, isDemo: true });
          setProfile(createDefaultProfile(parsed));
        }
      } catch {
        // Ignore parse errors
      } finally {
        if (mounted) setLoading(false);
      }
      return undefined;
    }

    const cleanupPromise = initAuth();
    return () => {
      mounted = false;
      if (typeof cleanupPromise === 'function') cleanupPromise();
    };
  }, [loadSupabaseProfile]);

  const signIn = useCallback(
    async ({ email, password }) => {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw new Error(mapAuthError(error));
        const prof = await loadSupabaseProfile(data.user);
        setUser(data.user);
        setProfile(prof);
        return { user: data.user, isDemo: false };
      }

      // Demo Mode login: check registered demo accounts first
      const accounts = readDemoAccounts();
      const existing = accounts[normalizedEmail];
      if (existing) {
        const hashed = await hashDemoPassword(password, existing.salt);
        if (hashed !== existing.passwordHash) {
          throw new Error('Incorrect password for this demo account.');
        }
        window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(existing.profile));
        setUser({ id: existing.profile.id, email: existing.profile.email, isDemo: true });
        setProfile(existing.profile);
        return { user: existing.profile, isDemo: true };
      }

      throw new Error(
        'No demo account found for this email. Create an account first or click "Try Instant Demo Student Dashboard".'
      );
    },
    [loadSupabaseProfile]
  );

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      college,
      degree,
      branch,
      gradYear,
      currentYear,
      targetRole,
      autoLogin = true,
    }) => {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth?mode=login`,
            data: {
              full_name: sanitizeText(fullName, 100),
              college: sanitizeText(college, 150),
              degree: sanitizeText(degree, 80),
              branch: sanitizeText(branch, 100),
              grad_year: gradYear ? String(gradYear) : '',
              current_year: sanitizeText(currentYear, 60),
              target_role: sanitizeText(targetRole, 80) || 'Frontend Developer',
            },
          },
        });
        if (error) throw new Error(mapAuthError(error));
        // Supabase returns empty identities when an existing confirmed email signs up again
        if (data?.user?.identities && data.user.identities.length === 0) {
          throw new Error(
            'An account with this email already exists. Please sign in or reset your password.'
          );
        }
        if (!autoLogin && data.session) {
          await supabase.auth.signOut();
        }
        return { user: data.user, needsEmailConfirmation: !data.session, isDemo: false };
      }

      // Demo Mode duplicate check & hashed password storage
      const accounts = readDemoAccounts();
      if (accounts[normalizedEmail]) {
        throw new Error(
          'An account with this email already exists. Please sign in instead.'
        );
      }

      const salt = Math.random().toString(36).slice(2, 10);
      const passwordHash = await hashDemoPassword(password, salt);
      const demoProfile = createDefaultProfile({
        id: `demo-${Date.now()}`,
        email: normalizedEmail,
        fullName: sanitizeText(fullName, 100) || 'Student',
        college: sanitizeText(college, 150),
        degree: sanitizeText(degree, 80),
        branch: sanitizeText(branch, 100),
        gradYear: gradYear ? String(gradYear) : '',
        currentYear: sanitizeText(currentYear, 60),
        targetRole: sanitizeText(targetRole, 80) || 'Frontend Developer',
        skills: [],
        interests: [],
        bio: '',
        isDemo: true,
      });

      accounts[normalizedEmail] = { salt, passwordHash, profile: demoProfile };
      writeDemoAccounts(accounts);
      if (autoLogin) {
        window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoProfile));
        setUser({ id: demoProfile.id, email: demoProfile.email, isDemo: true });
        setProfile(demoProfile);
      }
      return { user: demoProfile, needsEmailConfirmation: false, isDemo: true };
    },
    []
  );

  const resetPassword = useCallback(async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/auth?mode=reset`,
      });
      if (error) throw new Error(mapAuthError(error));
      return { isDemo: false };
    }
    return { isDemo: true };
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(mapAuthError(error));
      setPasswordRecoveryMode(false);
      return { isDemo: false };
    }
    setPasswordRecoveryMode(false);
    return { isDemo: true };
  }, []);

  const resendVerificationEmail = useCallback(async (email) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth?mode=login`,
        },
      });
      if (error) throw new Error(mapAuthError(error));
      return { isDemo: false };
    }
    return { isDemo: true };
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      const merged = createDefaultProfile({
        ...(profile || {}),
        ...updates,
        id: user?.id || profile?.id || 'demo-student-id',
        email: user?.email || profile?.email,
        isDemo: user?.isDemo ?? true,
      });

      if (isSupabaseConfigured && supabase && user && !user.isDemo) {
        const payload = {
          id: user.id,
          full_name: sanitizeText(merged.fullName, 100),
          college: sanitizeText(merged.college, 150),
          degree: sanitizeText(merged.degree, 80),
          branch: sanitizeText(merged.branch, 100),
          grad_year: merged.gradYear ? Number(merged.gradYear) : null,
          current_year: sanitizeText(merged.currentYear, 60),
          target_role: sanitizeText(merged.targetRole, 80),
          experience_level: sanitizeText(merged.experienceLevel, 40) || 'Beginner',
          interests: Array.isArray(merged.interests) ? merged.interests : [],
          skills: Array.isArray(merged.skills) ? merged.skills : [],
          bio: sanitizeText(merged.bio, 600),
          linkedin_url: sanitizeText(merged.linkedinUrl, 250),
          github_url: sanitizeText(merged.githubUrl, 250),
          portfolio_url: sanitizeText(merged.portfolioUrl, 250),
        };
        const { error } = await supabase.from('profiles').upsert(payload);
        if (error) throw new Error(error.message);
        setProfile(merged);
        return { isDemo: false, profile: merged };
      }

      // Demo Mode persistence (session + account record if registered)
      window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(merged));
      const accounts = readDemoAccounts();
      const key = (merged.email || '').toLowerCase();
      if (accounts[key]) {
        accounts[key].profile = merged;
        writeDemoAccounts(accounts);
      }
      setProfile(merged);
      return { isDemo: true, profile: merged };
    },
    [profile, user]
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    setPasswordRecoveryMode(false);
    setUser(null);
    setProfile(null);
  }, []);

  const enterDemoSession = useCallback(() => {
    const demoProfile = createDefaultProfile();
    window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoProfile));
    setUser({ id: demoProfile.id, email: demoProfile.email, isDemo: true });
    setProfile(demoProfile);
    return demoProfile;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        passwordRecoveryMode,
        isAuthenticated: Boolean(user),
        isSupabaseConfigured,
        signIn,
        signUp,
        resetPassword,
        updatePassword,
        resendVerificationEmail,
        updateProfile,
        signOut,
        enterDemoSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Mail,
  User,
  GraduationCap,
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
  Calendar,
  Bot,
  BarChart3,
  FileText,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import PageMeta from '../components/PageMeta';
import Button from '../components/Button';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  isValidEmail,
  sanitizeText,
  validateGradYear,
  validatePassword,
} from '../utils/validators';

const DEGREE_OPTIONS = ['B.Tech', 'B.E.', 'BCA', 'MCA', 'B.Sc.', 'M.Tech', 'MBA', 'Other'];
const BRANCH_OPTIONS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'AI & Data Science',
  'Mechanical / Electrical / Civil',
  'Computer Applications',
  'Other',
];
const ACADEMIC_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Final Year / Graduating',
  'Graduate / Fresher',
];
const ROLE_OPTIONS = [
  'Frontend Developer',
  'Backend Engineer',
  'Java Backend Developer',
  'Python Developer',
  'Full Stack Developer',
  'Data Analyst',
  'Software Engineer',
  'AI / ML Engineer',
];

export default function AuthPage({ defaultMode = 'register' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode');
  const redirectTarget = searchParams.get('redirect') || '/dashboard';

  const [mode, setMode] = useState(
    ['login', 'register', 'forgot', 'reset'].includes(initialMode) ? initialMode : defaultMode
  );

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('Computer Science & Engineering');
  const [gradYear, setGradYear] = useState('2027');
  const [currentYear, setCurrentYear] = useState('3rd Year');
  const [targetRole, setTargetRole] = useState('Frontend Developer');

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();
  const {
    signIn,
    signUp,
    resetPassword,
    updatePassword,
    resendVerificationEmail,
    enterDemoSession,
    passwordRecoveryMode,
    isSupabaseConfigured,
    isAuthenticated,
  } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (passwordRecoveryMode) {
      setMode('reset');
      return;
    }
    const paramMode = searchParams.get('mode');
    if (['login', 'register', 'forgot', 'reset'].includes(paramMode)) {
      setMode(paramMode);
      setError('');
      setSuccessMsg('');
    } else {
      setMode(defaultMode);
    }
  }, [searchParams, passwordRecoveryMode, defaultMode]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    setNeedsVerificationEmail('');
    setSearchParams({ mode: nextMode });
  }

  function handleRegistrationKeyDown(event) {
    if (
      mode !== 'register' ||
      event.key !== 'Enter' ||
      event.nativeEvent.isComposing ||
      !(event.target instanceof HTMLInputElement)
    ) {
      return;
    }

    const inputs = Array.from(
      event.currentTarget.querySelectorAll('input:not([type="hidden"]):not([disabled])')
    );
    const currentIndex = inputs.indexOf(event.target);
    const nextEmptyInput = inputs
      .slice(currentIndex + 1)
      .find((input) => input.value === '');

    if (nextEmptyInput) {
      event.preventDefault();
      nextEmptyInput.focus();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setNeedsVerificationEmail('');

    if (mode !== 'reset' && !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
    }

    if (mode === 'register') {
      if (sanitizeText(fullName, 100).length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (sanitizeText(college, 150).length < 2) {
        setError('Please enter your college or university name.');
        return;
      }
      const gradErr = validateGradYear(gradYear);
      if (gradErr) {
        setError(gradErr);
        return;
      }
      const pwdErr = validatePassword(password);
      if (pwdErr) {
        setError(pwdErr);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter carefully.');
        return;
      }
    }

    if (mode === 'reset') {
      const pwdErr = validatePassword(password);
      if (pwdErr) {
        setError(pwdErr);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await signIn({ email, password });
        showToast({
          type: 'success',
          title: res.isDemo ? 'Signed in (Demo Mode)' : 'Welcome back!',
          message: 'Opening your Student Dashboard.',
        });
        navigate(redirectTarget.startsWith('/') ? redirectTarget : '/dashboard');
      } else if (mode === 'register') {
        const res = await signUp({
          email,
          password,
          fullName,
          college,
          degree,
          branch,
          gradYear,
          currentYear,
          targetRole,
          autoLogin: false,
        });
        if (res.needsEmailConfirmation) {
          setNeedsVerificationEmail(email.trim());
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          setSuccessMsg(
            'Account registered! Please verify your email inbox, then sign in below.'
          );
        } else {
          setMode('login');
          setPassword('');
          setConfirmPassword('');
          setSuccessMsg(
            'Registration successful! Now log in below with your email and password to open your Student Dashboard.'
          );
          showToast({
            type: 'success',
            title: 'Registration complete!',
            message: 'Please log in with your new account.',
          });
        }
      } else if (mode === 'forgot') {
        const res = await resetPassword(email);
        setSuccessMsg(
          res.isDemo
            ? 'Demo Mode: Password reset emails send automatically once Supabase Auth is configured in .env.'
            : 'Password reset link sent! Check your email inbox and follow the link.'
        );
      } else if (mode === 'reset') {
        const res = await updatePassword(password);
        showToast({
          type: 'success',
          title: res.isDemo ? 'Demo Password Updated' : 'Password Updated!',
          message: 'You can now use your new password.',
        });
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (!needsVerificationEmail) return;
    setResending(true);
    try {
      await resendVerificationEmail(needsVerificationEmail);
      showToast({
        type: 'success',
        title: 'Verification email resent',
        message: `Check ${needsVerificationEmail} (including spam folder).`,
      });
    } catch (err) {
      setError(err?.message || 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  }

  function handleQuickDemo() {
    enterDemoSession();
    showToast({
      type: 'info',
      title: 'Demo Student Session Active',
      message: 'Explore the dashboard, profile, resume tools, and interview prep.',
    });
    navigate('/dashboard');
  }

  const hasLength = password.length >= 8;
  const hasLetterAndNumber = /[A-Za-z]/.test(password) && /\d/.test(password);

  return (
    <>
      <PageMeta
        title="Student Login & Registration — CampusConnect AI"
        description="Sign in, register your college profile, or reset your password on CampusConnect AI."
      />

      <section className="bg-slate-50 py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left SaaS Brand Showcase (Desktop) */}
            <aside className="bg-navy-grid hidden flex-col justify-between rounded-3xl border border-navy-800 p-8 text-white shadow-xl lg:col-span-5 lg:flex">
              <div>
                <BrandLogo theme="dark" size="lg" />
                <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/15 px-3 py-1 text-xs font-semibold text-electric-400">
                  Connect. Learn. Build. Get Hired.
                </p>
                <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight">
                  From Campus to Career, in One Guided Workspace.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Register your student profile once to unlock personalized learning roadmaps,
                  skill gap reports, A4 resume tools, and application tracking.
                </p>

                <div className="mt-7 space-y-3">
                  {[
                    { icon: Bot, title: 'AI Career Mentor', desc: 'Roadmaps & weekly plans tailored to your branch.' },
                    { icon: BarChart3, title: 'Skill Gap Analyzer', desc: 'Compare your skills against real role expectations.' },
                    { icon: FileText, title: 'A4 Resume Studio', desc: '3 clean templates with ATS & bullet feedback.' },
                    { icon: Briefcase, title: 'Jobs & 7-Stage Tracker', desc: 'Save openings & track every application status.' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-electric-600/20 text-electric-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{item.title}</p>
                          <p className="text-[11px] text-slate-300">{item.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-electric-400" />
                  <span>Protected by Row Level Security · Free Student Tier</span>
                </div>
                <Button variant="outlineLight" size="sm" to="/home" className="w-full">
                  Explore Full Landing Page
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </aside>

            {/* Right Auth Card */}
            <div className="flex items-center justify-center lg:col-span-7">
              <div className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex justify-center lg:hidden">
                  <BrandLogo theme="light" />
                </div>

            {/* Auth Provider Status Banner */}
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-electric-50/70 p-3 text-xs text-navy-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
              <span>
                {isSupabaseConfigured
                  ? 'Live Supabase Authentication is connected with encrypted password hashing & email verification.'
                  : 'Preview Mode: Supabase keys are not in .env yet. Accounts are stored locally in your browser with SHA-256 demo hashing so you can test duplicate checks, validation, and protected routes.'}
              </span>
            </div>

            {/* Mode Tabs: Register first, then Login */}
            {mode !== 'reset' && (
              <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  Student Login
                </button>
              </div>
            )}

            <h1 className="mt-6 font-display text-2xl font-extrabold text-navy-900">
              {mode === 'login'
                ? 'Welcome back'
                : mode === 'register'
                  ? 'Create your student profile'
                  : mode === 'reset'
                    ? 'Set a new password'
                    : 'Reset your password'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {mode === 'login'
                ? 'Sign in to access your career roadmap, resume studio, and applications.'
                : mode === 'register'
                  ? 'Tell us about your degree and target role to personalize your workspace.'
                  : mode === 'reset'
                    ? 'Enter a strong new password for your student account.'
                    : 'Enter your registered email to receive a password reset link.'}
            </p>
            {mode === 'register' && (
              <p className="mt-2 text-xs text-slate-500">
                Tip: Press Enter in a field to move to the next empty field.
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
                {needsVerificationEmail && (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResendVerification}
                    className="font-semibold text-electric-700 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {resending ? 'Resending...' : 'Resend verification email'}
                  </button>
                )}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              onKeyDown={handleRegistrationKeyDown}
              className="mt-5 space-y-4"
              noValidate
            >
              {mode === 'register' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-semibold text-navy-900">
                        Full Name *
                      </label>
                      <div className="relative mt-1">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="auth-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g., Ananya Nair"
                          className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="auth-college" className="block text-xs font-semibold text-navy-900">
                        College / University Name *
                      </label>
                      <div className="relative mt-1">
                        <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="auth-college"
                          type="text"
                          required
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          placeholder="e.g., NIT / State Engineering College"
                          className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="auth-degree" className="block text-xs font-semibold text-navy-900">
                        Degree *
                      </label>
                      <div className="relative mt-1">
                        <BookOpen className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <select
                          id="auth-degree"
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        >
                          {DEGREE_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="auth-branch" className="block text-xs font-semibold text-navy-900">
                        Branch / Specialization *
                      </label>
                      <select
                        id="auth-branch"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="auth-current-year" className="block text-xs font-semibold text-navy-900">
                        Current Academic Year *
                      </label>
                      <select
                        id="auth-current-year"
                        value={currentYear}
                        onChange={(e) => setCurrentYear(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                      >
                        {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="auth-grad-year" className="block text-xs font-semibold text-navy-900">
                        Graduation Year *
                      </label>
                      <div className="relative mt-1">
                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="auth-grad-year"
                          type="number"
                          min="2015"
                          max="2033"
                          required
                          value={gradYear}
                          onChange={(e) => setGradYear(e.target.value)}
                          placeholder="2027"
                          className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="auth-role" className="block text-xs font-semibold text-navy-900">
                        Target Role
                      </label>
                      <select
                        id="auth-role"
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {mode !== 'reset' && (
                <div>
                  <label htmlFor="auth-email" className="block text-xs font-semibold text-navy-900">
                    Email Address *
                  </label>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@college.edu"
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-password" className="block text-xs font-semibold text-navy-900">
                      {mode === 'reset' ? 'New Password *' : 'Password *'}
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative mt-1">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'login' ? 'Enter your password' : 'Min 8 chars, letters & numbers'
                      }
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-10 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {(mode === 'register' || mode === 'reset') && (
                <>
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-semibold text-navy-900"
                    >
                      Confirm Password *
                    </label>
                    <div className="relative mt-1">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:border-electric-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Password Strength Checklist */}
                  <div className="flex flex-wrap gap-3 text-[11px]">
                    <span className={hasLength ? 'font-semibold text-emerald-700' : 'text-slate-500'}>
                      {hasLength ? '✓' : '○'} 8+ characters
                    </span>
                    <span
                      className={
                        hasLetterAndNumber ? 'font-semibold text-emerald-700' : 'text-slate-500'
                      }
                    >
                      {hasLetterAndNumber ? '✓' : '○'} Letters & numbers
                    </span>
                    <span
                      className={
                        password && password === confirmPassword
                          ? 'font-semibold text-emerald-700'
                          : 'text-slate-500'
                      }
                    >
                      {password && password === confirmPassword ? '✓' : '○'} Passwords match
                    </span>
                  </div>
                </>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Please wait...
                  </>
                ) : mode === 'login' ? (
                  'Sign In'
                ) : mode === 'register' ? (
                  'Create Student Account'
                ) : mode === 'reset' ? (
                  'Update Password'
                ) : (
                  'Send Reset Link'
                )}
              </Button>
            </form>

            {(mode === 'forgot' || mode === 'reset') && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="mt-4 w-full text-center text-xs font-semibold text-electric-600 hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            )}

            {!isSupabaseConfigured && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full"
                  onClick={handleQuickDemo}
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Try Instant Demo Student Dashboard'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="mt-5 text-center lg:hidden">
              <Button variant="ghost" size="sm" to="/home">
                Explore Website Landing Page
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          </div>
          </div>
        </div>
      </section>
    </>
  );
}

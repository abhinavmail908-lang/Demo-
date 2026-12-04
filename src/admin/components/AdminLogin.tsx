import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useRestaurantData } from '../../context/RestaurantDataContext';
import { supabaseConfigMeta } from '../../lib/supabase';

interface AdminLoginProps {
  onBackToSite: () => void;
  isDark: boolean;
}

function mapSupabaseAuthError(err: unknown): string {
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message?: string }).message)
        : '';

  const lower = message.toLowerCase();
  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid_credentials')
  ) {
    return 'Invalid email or password. Please verify your owner credentials.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address has not been confirmed in Supabase Auth yet. Please verify your inbox or confirm the user in Supabase Dashboard → Authentication.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Too many sign-in attempts. Please wait a few minutes and try again.';
  }
  if (lower.includes('provider is not enabled')) {
    return 'Google OAuth provider is not enabled yet in Supabase Dashboard → Authentication → Providers. You can sign in with Email & Password above or enable Google OAuth.';
  }
  if (lower.includes('fetch') || lower.includes('network')) {
    return 'Network error while connecting to Supabase Authentication. Check your internet connection and VITE_SUPABASE_URL.';
  }
  return message || 'Unable to sign in right now. Please try again.';
}

export function AdminLogin({ onBackToSite, isDark }: AdminLoginProps) {
  const {
    user,
    isAuthorizedOwner,
    isConfigured,
    signInWithGoogle,
    signInWithEmail,
    sendResetEmail,
    logoutOwner,
    publicData,
  } = useRestaurantData();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your owner email and password.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      setSuccessMsg(
        'Signed in successfully. Verifying restaurant role in Supabase...'
      );
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      setSuccessMsg('Redirecting to Google OAuth via Supabase...');
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
      setGoogleLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim()) {
      setErrorMsg(
        'Enter your registered owner email to receive a password reset link.'
      );
      return;
    }

    setLoading(true);
    try {
      await sendResetEmail(email);
      setSuccessMsg(
        'If an owner account matches that email, a Supabase password reset link has been sent.'
      );
    } catch (err) {
      setErrorMsg(mapSupabaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const isUnauthorizedSignedIn = Boolean(user && !isAuthorizedOwner);

  return (
    <div
      className={`admin-root min-h-screen flex flex-col justify-between px-4 py-6 sm:px-6 ${
        isDark ? 'admin-dark' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-[#1B4332] dark:text-[#95D5B2] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {publicData.name}
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          <ShieldCheck className="w-4 h-4 text-[#2D6A4F] dark:text-[#74C69D]" />
          Owner Portal · Protected by Supabase RLS
        </div>
      </div>

      {/* Centered Liquid Glass Login Card */}
      <div className="flex-1 flex items-center justify-center py-10">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[440px] liquid-glass rounded-3xl p-7 sm:p-9"
        >
          {/* Restaurant Logo & Header */}
          <div className="text-center mb-7">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#1B4332] text-white flex items-center justify-center shadow-lg shadow-[#1B4332]/20 mb-4 overflow-hidden">
              {publicData.logoUrl ? (
                <img
                  src={publicData.logoUrl}
                  alt={publicData.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UtensilsCrossed className="w-6 h-6 text-[#D8F3DC]" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#161B18] dark:text-white">
              {publicData.name}
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
              {mode === 'login'
                ? 'Restaurant Admin Panel · Owner Sign In'
                : 'Reset your administrator password'}
            </p>
          </div>

          {/* Missing or misconfigured Supabase environment variables banner */}
          {!isConfigured && (
            <div className="mb-6 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 p-4 text-xs overflow-hidden">
              <div className="flex items-start gap-2.5 min-w-0">
                <Database className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-1 min-w-0 flex-1 break-words">
                  <p className="font-semibold text-sky-900 dark:text-sky-200">
                    {supabaseConfigMeta.isSecretKeyMisconfigured
                      ? 'Secret Key Blocked for Browser Safety'
                      : 'Supabase Publishable / Anon Key Required'}
                  </p>
                  <p className="text-sky-800/90 dark:text-sky-300/90 leading-relaxed">
                    {supabaseConfigMeta.isSecretKeyMisconfigured ? (
                      <>
                        A private <code className="font-mono font-semibold">sb_secret_*</code>{' '}
                        key cannot be used in browser code. Replace{' '}
                        <code className="font-mono font-semibold break-all">VITE_SUPABASE_ANON_KEY</code>{' '}
                        with your public{' '}
                        <code className="font-mono font-semibold">sb_publishable_*</code> or{' '}
                        <code className="font-mono font-semibold">anon</code> key from Supabase
                        Project Settings → API Keys, then trigger a new Netlify deploy.
                      </>
                    ) : (
                      <>
                        In Netlify → <strong>Environment variables</strong>, add{' '}
                        <code className="font-mono font-semibold break-all">VITE_SUPABASE_ANON_KEY</code>{' '}
                        (or <code className="font-mono font-semibold break-all">VITE_SUPABASE_PUBLISHABLE_KEY</code>)
                        with your Supabase <code className="font-mono">sb_publishable_*</code> or{' '}
                        <code className="font-mono">anon</code> public key for{' '}
                        <span className="font-mono break-all">{supabaseConfigMeta.projectUrl}</span>,
                        then click <strong>Trigger deploy</strong>.
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Signed-in but unauthorized banner */}
          {isUnauthorizedSignedIn && (
            <div className="mb-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-4 text-sm">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-semibold text-amber-900 dark:text-amber-200">
                    Access Restricted
                  </p>
                  <p className="text-amber-800/90 dark:text-amber-300/90 text-xs leading-relaxed">
                    Signed in as <span className="font-medium">{user?.email}</span>,
                    which does not have an active{' '}
                    <code className="font-mono">owner</code>,{' '}
                    <code className="font-mono">admin</code>, or{' '}
                    <code className="font-mono">manager</code> role in the Supabase{' '}
                    <code className="font-mono">profiles</code> table.
                  </p>
                  <button
                    type="button"
                    onClick={logoutOwner}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 underline underline-offset-2 cursor-pointer"
                  >
                    Sign out and switch account
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Feedback messages */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 flex items-start gap-2.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-800/60 px-3.5 py-3 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </motion.div>
            )}
            {successMsg && (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-5 flex items-start gap-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 px-3.5 py-3 text-xs text-emerald-800 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {mode === 'login' ? (
            <>
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                  >
                    Owner Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@demoresto.example"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 focus:border-[#1B4332] transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setSuccessMsg(null);
                        setMode('forgot');
                      }}
                      className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 focus:border-[#1B4332] transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading || !isConfigured}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In to Dashboard'
                  )}
                </button>
              </form>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-200/80 dark:border-white/10" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                  <span className="px-3 bg-white/85 dark:bg-[#141C18] text-neutral-400 rounded-full">
                    Or owner SSO
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading || !isConfigured}
                className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-white/5 hover:bg-neutral-50 dark:hover:bg-white/10 border border-neutral-200 dark:border-white/10 text-neutral-800 dark:text-white text-sm font-medium transition-all flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                )}
                Continue with Google (Owner)
              </button>
            </>
          ) : (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Registered Owner Email
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@demoresto.example"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 focus:border-[#1B4332]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !isConfigured}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending reset link...
                  </>
                ) : (
                  'Send Password Reset Email'
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setSuccessMsg(null);
                  setMode('login');
                }}
                className="w-full py-2 text-xs font-medium text-neutral-500 hover:text-neutral-800 dark:hover:text-white cursor-pointer"
              >
                Return to Sign In
              </button>
            </form>
          )}

          <p className="mt-6 pt-5 border-t border-neutral-200/70 dark:border-white/10 text-center text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Public registration is disabled. Only invited restaurant owners, admins, and managers verified via Supabase PostgreSQL Row Level Security can access this dashboard.
          </p>
        </motion.div>
      </div>

      <div className="text-center text-xs text-neutral-400">
        {publicData.name} Management Console · Supabase Real-Time Sync
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DVLogo } from '../components/brand/DVLogo';
import { GoogleSignInIcon } from '../components/ui/GoogleSignInIcon';
import { isFirebaseConfigured } from '../lib/firebase';

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle, continueAsGuest, resetPassword } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      showToast('Welcome back to DV MUSIC');
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    setError('');
    try {
      const msg = await resetPassword(email);
      showToast(msg, 'info');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      showToast('Signed in with Google');
      navigate('/home', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = async () => {
    await continueAsGuest();
    showToast('Exploring DV MUSIC as Guest');
    navigate('/home', { replace: true });
  };

  return (
    <div className="dv-ambient-bg flex min-h-screen flex-col items-center justify-center px-6 py-10">
      <div className="animate-dv-enter w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <DVLogo size={64} className="mb-4" />
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#9CA3AF]">
            Sign in to continue to <span className="font-semibold text-[#C084FC]">DV MUSIC</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="dv-surface space-y-4 rounded-3xl p-6 shadow-2xl">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="login-email" className="text-xs font-semibold text-[#D1D5DB]">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-white placeholder-[#6B7280] transition focus:border-[#A855F7] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-semibold text-[#D1D5DB]">
                Password
              </label>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-[#C084FC] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-10 pr-11 text-sm text-white placeholder-[#6B7280] transition focus:border-[#A855F7] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={showPwd ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-white"
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="dv-btn-primary w-full rounded-xl py-3.5 text-sm font-bold disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] uppercase tracking-wider text-[#6B7280]">or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-3 text-sm font-semibold text-[#111827] shadow-sm transition hover:bg-white/90 active:scale-[0.98] disabled:opacity-50"
          >
            <GoogleSignInIcon className="h-4 w-4" />
            <span>Continue with Google</span>
          </button>

          <button
            type="button"
            onClick={handleGuest}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-3 text-sm font-semibold text-[#F8F7FC] transition hover:bg-white/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#C084FC]" />
            <span>Explore as Guest</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#9CA3AF]">
          New to DV MUSIC?{' '}
          <Link to="/register" className="font-semibold text-[#C084FC] hover:underline">
            Create account
          </Link>
        </p>

        <p className="mt-4 text-center text-[11px] text-[#6B7280]">
          {isFirebaseConfigured
            ? 'Connected to live Firebase Authentication & Firestore.'
            : 'Offline-first mode active. Connect Firebase .env anytime for cloud sync.'}
        </p>
      </div>
    </div>
  );
};

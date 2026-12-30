import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Seo from '../components/Seo.jsx';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

export default function ResetPassword() {
  const {
    isPasswordRecovery,
    setIsPasswordRecovery,
    setAuthModal,
    updateUserPassword,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // Close auth modal on this dedicated page so forms never double up
  useEffect(() => {
    setAuthModal((prev) => (prev.open && prev.mode === 'reset' ? { open: false, mode: 'login' } : prev));
  }, [setAuthModal]);

  // Verify the Supabase recovery session securely
  useEffect(() => {
    let active = true;
    if (!isSupabaseConfigured || !supabase) {
      setChecking(false);
      return undefined;
    }

    const hashHasRecovery = window.location.hash.includes('type=recovery');
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const valid = Boolean(data?.session && (isPasswordRecovery || hashHasRecovery));
      setHasValidSession(valid);
      if (valid) setIsPasswordRecovery(true);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && session) {
        setIsPasswordRecovery(true);
        setHasValidSession(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [isPasswordRecovery, setIsPasswordRecovery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!hasValidSession) {
      setError('Invalid or expired recovery session. Please request a new reset link.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please try again.');
      return;
    }

    setSubmitting(true);
    try {
      await updateUserPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setDone(true);
      showToast('Password updated successfully!');
    } catch (err) {
      setError(err?.message || 'Could not update password. Please request a new reset link.');
    } finally {
      setSubmitting(false);
    }
  };

  const goToLogin = () => {
    navigate('/');
    setAuthModal({ open: true, mode: 'login' });
  };

  return (
    <div className="max-w-md mx-auto px-5 py-16 sm:py-24">
      <Seo title="Reset Password" path="/reset-password" noIndex />
      <div className="bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-6 sm:p-8">
        {checking ? (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#42AF90] mx-auto" />
            <p className="text-sm text-[#55615E]">Validating your recovery link...</p>
          </div>
        ) : done ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#42AF90]" />
            </div>
            <h1 className="text-2xl font-bold text-[#0B2E33]">Password Updated!</h1>
            <p className="text-sm text-[#55615E]">
              Your password has been updated securely. Return to login to access your account.
            </p>
            <button
              type="button"
              onClick={goToLogin}
              className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : !hasValidSession ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-[#0B2E33]">Reset Link Required</h1>
            <p className="text-sm text-[#55615E]">
              This password reset link is invalid or has expired. Please request a fresh recovery
              link from the login window.
            </p>
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setAuthModal({ open: true, mode: 'forgot' });
              }}
              className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold cursor-pointer"
            >
              Request Reset Link
            </button>
          </div>
        ) : (
          <>
            <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5 text-[#42AF90]" />
            </div>
            <h1 className="text-2xl font-bold text-[#0B2E33]">Set New Password</h1>
            <p className="text-sm text-[#55615E] mt-1">
              Choose a new password for your Shikhar Himalayan Tours account.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="page-new-password"
                  className="block text-xs font-medium text-[#151A18] mb-1.5"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="page-new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] pl-4 pr-11 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#55615E] hover:text-[#0B2E33] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="page-confirm-password"
                  className="block text-xs font-medium text-[#151A18] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="page-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Updating password...' : 'Update Password'}
              </button>

              <p className="text-[11px] text-center text-[#55615E]">
                Secured by Supabase Auth.
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Search,
  MapPin,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Info,
  Loader2,
  Mail,
  Smartphone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { DESTINATIONS } from '../data/destinations.js';
import { PACKAGES } from '../data/packages.js';
import { formatINR } from '../utils/format.js';
import { COUNTRY_CODES, EMAIL_REGEX, formatPhoneDisplay, normalizeToE164 } from '../utils/phone.js';
import OtpInputs, { OTP_LENGTH } from './OtpInputs.jsx';

const RESEND_COOLDOWN_SECONDS = 60;

function isRateLimitError(err) {
  const msg = String(err?.message || '').toLowerCase();
  return (
    err?.status === 429 ||
    err?.code === 'over_email_send_rate_limit' ||
    err?.code === 'over_sms_send_rate_limit' ||
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('security purposes')
  );
}

function getFriendlyAuthError(err, channel) {
  const msg = String(err?.message || '').toLowerCase();
  if (isRateLimitError(err)) {
    return 'Too many requests. Please wait a minute before trying again.';
  }
  if (channel === 'phone') {
    if (
      msg.includes('phone provider') ||
      msg.includes('unsupported phone') ||
      msg.includes('sms_send_failed') ||
      err?.code === 'phone_provider_disabled'
    ) {
      return 'Mobile OTP is not configured yet in Supabase. Enable Phone Auth and add a test number in the Supabase dashboard.';
    }
  }
  if (msg.includes('expired')) {
    return 'This verification code has expired. Please request a new code.';
  }
  if (msg.includes('invalid') || msg.includes('token')) {
    return 'Incorrect verification code. Please check and try again.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export function AuthModal() {
  const {
    authModal,
    setAuthModal,
    sendEmailOtp,
    verifyEmailOtp,
    sendPhoneOtp,
    verifyPhoneOtp,
    completeOnboarding,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  // Internal modal views:
  // 'choose' | 'email' | 'phone' | 'otp' | 'onboarding' | 'success'
  const [channel, setChannel] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [activeE164, setActiveE164] = useState('');
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [resendCooldown, setResendCooldown] = useState(0);

  // Onboarding state (shown only for new users)
  const [fullName, setFullName] = useState('');
  const [optEmail, setOptEmail] = useState('');
  const [optPhone, setOptPhone] = useState('');
  const [verifiedName, setVerifiedName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Normalize any legacy modal mode strings (e.g. 'login'/'signup') to unified entry
  const rawMode = authModal.mode || 'choose';
  const mode =
    rawMode === 'login' || rawMode === 'signup' || rawMode === 'forgot' ? 'choose' : rawMode;

  useEffect(() => {
    setError('');
    setInfoMsg('');
    if (!authModal.open) {
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setSubmitting(false);
      setResending(false);
      setFullName('');
      setOptEmail('');
      setOptPhone('');
    }
  }, [authModal.open, mode]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && authModal.open && !submitting) {
        setAuthModal({ open: false, mode: 'choose', returnTo: null });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModal.open, submitting, setAuthModal]);

  useEffect(() => {
    if (mode !== 'success' || !authModal.open) return undefined;
    const t = window.setTimeout(() => {
      const target = authModal.returnTo;
      setAuthModal({ open: false, mode: 'choose', returnTo: null });
      if (target) navigate(target);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [mode, authModal.open, authModal.returnTo, navigate, setAuthModal]);

  if (!authModal.open) return null;

  const closeModal = () => {
    if (submitting) return;
    setAuthModal({ open: false, mode: 'choose', returnTo: null });
  };

  const switchMode = (nextMode) => {
    setError('');
    setInfoMsg('');
    if (nextMode !== 'otp') {
      setOtpDigits(Array(OTP_LENGTH).fill(''));
    }
    setAuthModal((prev) => ({ ...prev, open: true, mode: nextMode }));
  };

  // --- Step Handlers ---

  const handleRequestEmailOtp = async (e) => {
    e?.preventDefault();
    if (submitting || resending) return;
    setError('');
    setInfoMsg('');

    const clean = email.trim().toLowerCase();
    if (!clean || !EMAIL_REGEX.test(clean)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendEmailOtp(clean);
      setChannel('email');
      setEmail(clean);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setAuthModal((prev) => ({ ...prev, open: true, mode: 'otp' }));
      setInfoMsg('A 6-digit verification code has been sent to your email.');
    } catch (err) {
      if (isRateLimitError(err)) setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setError(getFriendlyAuthError(err, 'email'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestPhoneOtp = async (e) => {
    e?.preventDefault();
    if (submitting || resending) return;
    setError('');
    setInfoMsg('');

    const parsed = normalizeToE164(countryCode, phoneInput);
    if (!parsed.valid) {
      setError(parsed.error);
      return;
    }

    setSubmitting(true);
    try {
      await sendPhoneOtp(parsed.e164);
      setChannel('phone');
      setActiveE164(parsed.e164);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setAuthModal((prev) => ({ ...prev, open: true, mode: 'otp' }));
      setInfoMsg('Verification code requested. Enter the 6-digit code to continue.');
    } catch (err) {
      if (isRateLimitError(err)) setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setError(getFriendlyAuthError(err, 'phone'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (overrideToken) => {
    if (submitting) return;
    const token = typeof overrideToken === 'string' ? overrideToken : otpDigits.join('');
    if (token.length !== OTP_LENGTH) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }

    setError('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      const verifiedUser =
        channel === 'phone'
          ? await verifyPhoneOtp({ phone: activeE164, token })
          : await verifyEmailOtp({ email, token });

      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setVerifiedName(verifiedUser?.hasCustomName ? verifiedUser.name : '');

      if (!verifiedUser?.onboardingCompleted) {
        setFullName(verifiedUser?.hasCustomName ? verifiedUser.name : '');
        setOptEmail('');
        setOptPhone('');
        setAuthModal((prev) => ({ ...prev, open: true, mode: 'onboarding' }));
      } else {
        setAuthModal((prev) => ({ ...prev, open: true, mode: 'success' }));
        showToast(`Welcome back, ${verifiedUser?.name || 'traveler'}!`);
      }
    } catch (err) {
      setError(getFriendlyAuthError(err, channel));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending || submitting) return;
    setError('');
    setInfoMsg('');
    setResending(true);
    try {
      if (channel === 'phone') {
        await sendPhoneOtp(activeE164);
      } else {
        await sendEmailOtp(email);
      }
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMsg('A fresh 6-digit verification code has been requested.');
    } catch (err) {
      if (isRateLimitError(err)) setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setError(getFriendlyAuthError(err, channel));
    } finally {
      setResending(false);
    }
  };

  const handleOnboardingSubmit = async (e, skipOptional = false) => {
    e?.preventDefault();
    if (submitting) return;
    setError('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    let extraEmail = null;
    let extraPhone = null;

    if (!skipOptional) {
      if (channel === 'phone' && optEmail.trim()) {
        if (!EMAIL_REGEX.test(optEmail.trim())) {
          setError('Please enter a valid optional email address, or leave it blank.');
          return;
        }
        extraEmail = optEmail.trim().toLowerCase();
      }
      if (channel === 'email' && optPhone.trim()) {
        const parsed = normalizeToE164(countryCode, optPhone);
        if (!parsed.valid) {
          setError(parsed.error);
          return;
        }
        extraPhone = parsed.e164;
      }
    }

    setSubmitting(true);
    try {
      const updated = await completeOnboarding({
        fullName,
        email: extraEmail,
        phone: extraPhone,
      });
      setVerifiedName(updated?.name || fullName.trim());
      setAuthModal((prev) => ({ ...prev, open: true, mode: 'success' }));
      showToast(`Welcome to Shikhar, ${updated?.name || fullName.trim()}!`);
    } catch (err) {
      setError(err?.message || 'Could not save your profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const otpComplete = otpDigits.join('').length === OTP_LENGTH;
  const activeStepIndex =
    mode === 'choose' ? 1 : mode === 'email' || mode === 'phone' ? 2 : mode === 'otp' ? 3 : 4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#0B2E33]/55 backdrop-blur-xs" onClick={closeModal} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Welcome to Shikhar authentication"
        className="relative z-10 w-full max-w-md bg-[#FAF9F5] rounded-3xl border border-[#E4E6E1] shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
      >
        <button
          type="button"
          onClick={closeModal}
          disabled={submitting}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#EEF3EF] disabled:opacity-40 cursor-pointer"
        >
          <X aria-hidden="true" className="w-5 h-5" />
        </button>

        {/* Subtle progress bar */}
        {mode !== 'success' && (
          <div className="flex items-center gap-1.5 mb-5 pr-8" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1 rounded-full transition-all duration-300 ${
                  step <= activeStepIndex ? 'bg-[#42AF90] w-8' : 'bg-[#E4E6E1] w-5'
                }`}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
          >
            {/* 1. Unified Method Selection */}
            {mode === 'choose' && (
              <div>
                <h3 className="text-2xl font-bold text-[#0B2E33]">Welcome to Shikhar</h3>
                <p className="text-sm text-[#55615E] mt-1">
                  Your Himalayan adventure starts here. Sign in or join seamlessly with a 6-digit
                  code—no password needed.
                </p>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => switchMode('email')}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white py-3.5 px-5 text-sm font-semibold transition-colors shadow-sm cursor-pointer"
                  >
                    <Mail aria-hidden="true" className="w-4 h-4" />
                    Continue with Email
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('phone')}
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-full border border-[#0B2E33]/20 bg-white hover:bg-[#EEF3EF] text-[#0B2E33] py-3.5 px-5 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Smartphone aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    Continue with Mobile Number
                  </button>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E4E6E1] flex items-center justify-center gap-1.5 text-[11px] text-[#55615E]">
                  <ShieldCheck aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
                  <span>Passwordless &amp; secured by Supabase Auth</span>
                </div>
              </div>
            )}

            {/* 2a. Email OTP Entry */}
            {mode === 'email' && (
              <div>
                <h3 className="text-2xl font-bold text-[#0B2E33]">Continue with Email</h3>
                <p className="text-sm text-[#55615E] mt-1">
                  We’ll send a 6-digit one-time code to verify your email address.
                </p>

                <form onSubmit={handleRequestEmailOtp} noValidate className="mt-6 space-y-4">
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
                      htmlFor="auth-otp-email"
                      className="block text-xs font-medium text-[#151A18] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-otp-email"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                </form>

                <div className="mt-5 pt-4 border-t border-[#E4E6E1] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('choose')}
                    className="inline-flex items-center gap-1 font-semibold text-[#134E4A] hover:underline cursor-pointer"
                  >
                    <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('phone')}
                    className="text-[#55615E] hover:text-[#0B2E33] hover:underline cursor-pointer"
                  >
                    Use Mobile Number instead
                  </button>
                </div>
              </div>
            )}

            {/* 2b. Mobile Number OTP Entry */}
            {mode === 'phone' && (
              <div>
                <h3 className="text-2xl font-bold text-[#0B2E33]">Continue with Mobile</h3>
                <p className="text-sm text-[#55615E] mt-1">
                  Enter your mobile number to receive a 6-digit verification code.
                </p>

                <form onSubmit={handleRequestPhoneOtp} noValidate className="mt-6 space-y-4">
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
                      htmlFor="auth-country-code"
                      className="block text-xs font-medium text-[#151A18] mb-1.5"
                    >
                      Country Code
                    </label>
                    <select
                      id="auth-country-code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-full rounded-xl border border-[#E4E6E1] bg-white pl-3.5 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-phone-number"
                      className="block text-xs font-medium text-[#151A18] mb-1.5"
                    >
                      Mobile Number
                    </label>
                    <div className="flex items-center rounded-xl border border-[#E4E6E1] bg-white focus-within:ring-2 focus-within:ring-[#42AF90] overflow-hidden">
                      <span className="px-3.5 py-3 text-sm font-semibold text-[#0B2E33] bg-[#EEF3EF]/60 border-r border-[#E4E6E1]">
                        {countryCode}
                      </span>
                      <input
                        id="auth-phone-number"
                        type="tel"
                        inputMode="tel"
                        required
                        autoFocus
                        autoComplete="tel-national"
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="98765 43210"
                        className="w-full px-3.5 py-3 text-sm focus:outline-none"
                      />
                    </div>
                  </div>

                  {import.meta.env.DEV && (
                    <div className="rounded-xl bg-[#EEF3EF] border border-[#42AF90]/30 px-3.5 py-2.5 text-[11px] text-[#134E4A] leading-relaxed">
                      <strong>Dev testing mode:</strong> Configure Supabase Auth test phone numbers
                      in your dashboard to verify mobile OTP without sending real SMS.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Sending OTP...' : 'Send OTP'}
                  </button>
                </form>

                <div className="mt-5 pt-4 border-t border-[#E4E6E1] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => switchMode('choose')}
                    className="inline-flex items-center gap-1 font-semibold text-[#134E4A] hover:underline cursor-pointer"
                  >
                    <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('email')}
                    className="text-[#55615E] hover:text-[#0B2E33] hover:underline cursor-pointer"
                  >
                    Use Email instead
                  </button>
                </div>
              </div>
            )}

            {/* 3. Shared 6-Digit OTP Verification */}
            {mode === 'otp' && (
              <div>
                <h3 className="text-2xl font-bold text-[#0B2E33]">
                  {channel === 'phone' ? 'Verify Your Mobile' : 'Verify Your Email'}
                </h3>
                <p className="text-sm text-[#55615E] mt-1">
                  Enter the 6-digit verification code sent to{' '}
                  <span className="font-semibold text-[#0B2E33] break-all">
                    {channel === 'phone' ? formatPhoneDisplay(activeE164) : email}
                  </span>
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerifyOtp();
                  }}
                  className="mt-6 space-y-5"
                >
                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700"
                    >
                      {error}
                    </div>
                  )}
                  {infoMsg && (
                    <div
                      role="status"
                      className="rounded-xl bg-[#EEF3EF] border border-[#42AF90]/40 px-3.5 py-2.5 text-xs text-[#0B2E33]"
                    >
                      {infoMsg}
                    </div>
                  )}

                  <OtpInputs
                    digits={otpDigits}
                    setDigits={setOtpDigits}
                    disabled={submitting}
                    onComplete={(fullCode) => handleVerifyOtp(fullCode)}
                  />

                  <button
                    type="submit"
                    disabled={submitting || !otpComplete}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Verifying...' : 'Verify OTP'}
                  </button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || resending || submitting}
                      onClick={handleResendOtp}
                      className="font-semibold text-[#134E4A] hover:underline disabled:text-[#55615E] disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                    >
                      {resending
                        ? 'Resending...'
                        : resendCooldown > 0
                          ? `Resend OTP in ${resendCooldown}s`
                          : 'Resend OTP'}
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => switchMode(channel === 'phone' ? 'phone' : 'email')}
                      className="text-[#55615E] hover:text-[#0B2E33] hover:underline cursor-pointer"
                    >
                      {channel === 'phone' ? 'Change number' : 'Change email'}
                    </button>
                  </div>
                </form>

                <div className="mt-5 pt-4 border-t border-[#E4E6E1] text-center">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => switchMode('choose')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E4A] hover:underline cursor-pointer"
                  >
                    <ArrowLeft aria-hidden="true" className="w-3.5 h-3.5" />
                    Choose another method
                  </button>
                </div>
              </div>
            )}

            {/* 4. New User Onboarding */}
            {mode === 'onboarding' && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center mb-3">
                  <UserCheck aria-hidden="true" className="w-5 h-5 text-[#42AF90]" />
                </div>
                <h3 className="text-2xl font-bold text-[#0B2E33]">Complete Your Profile</h3>
                <p className="text-sm text-[#55615E] mt-1">
                  Tell us your name so we can personalize your Himalayan bookings.
                </p>

                <form
                  onSubmit={(e) => handleOnboardingSubmit(e, false)}
                  noValidate
                  className="mt-5 space-y-4"
                >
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
                      htmlFor="onboard-name"
                      className="block text-xs font-medium text-[#151A18] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="onboard-name"
                      type="text"
                      required
                      autoFocus
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>

                  {channel === 'phone' ? (
                    <div>
                      <label
                        htmlFor="onboard-email"
                        className="block text-xs font-medium text-[#151A18] mb-1.5"
                      >
                        Email Address <span className="text-[#55615E] font-normal">(optional)</span>
                      </label>
                      <input
                        id="onboard-email"
                        type="email"
                        autoComplete="email"
                        value={optEmail}
                        onChange={(e) => setOptEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                      />
                      <p className="text-[11px] text-[#55615E] mt-1">
                        Saved as contact preference only. Verify it later in Profile to enable
                        email sign-in.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="onboard-phone"
                        className="block text-xs font-medium text-[#151A18] mb-1.5"
                      >
                        Mobile Number <span className="text-[#55615E] font-normal">(optional)</span>
                      </label>
                      <div className="flex items-center rounded-xl border border-[#E4E6E1] bg-white focus-within:ring-2 focus-within:ring-[#42AF90] overflow-hidden">
                        <span className="px-3.5 py-3 text-sm font-semibold text-[#0B2E33] bg-[#EEF3EF]/60 border-r border-[#E4E6E1]">
                          {countryCode}
                        </span>
                        <input
                          id="onboard-phone"
                          type="tel"
                          inputMode="tel"
                          value={optPhone}
                          onChange={(e) => setOptPhone(e.target.value)}
                          placeholder="98765 43210"
                          className="w-full px-3.5 py-3 text-sm focus:outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-[#55615E] mt-1">
                        Saved as contact preference only. Verify it later in Profile to enable
                        mobile OTP sign-in.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Saving...' : 'Save & Continue'}
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={(e) => handleOnboardingSubmit(e, true)}
                    className="w-full text-xs font-semibold text-[#55615E] hover:text-[#0B2E33] py-1 cursor-pointer"
                  >
                    Skip optional details
                  </button>
                </form>
              </div>
            )}

            {/* 5. Verification / Onboarding Success */}
            {mode === 'success' && (
              <div className="py-5 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
                  <CheckCircle2 aria-hidden="true" className="w-8 h-8 text-[#42AF90]" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-[#0B2E33]">You’re signed in!</h3>
                  <p className="text-sm text-[#55615E] mt-1">
                    Welcome{verifiedName ? `, ${verifiedName}` : ''}. Continuing your Himalayan
                    journey...
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target = authModal.returnTo;
                    setAuthModal({ open: false, mode: 'choose', returnTo: null });
                    if (target) navigate(target);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold cursor-pointer"
                >
                  Continue
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedPackages = PACKAGES.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.state.toLowerCase().includes(q) ||
      p.locations.some((l) => l.toLowerCase().includes(q)) ||
      p.category.some((c) => c.toLowerCase().includes(q))
  ).slice(0, 4);

  const matchedDests = DESTINATIONS.filter(
    (d) =>
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.state.toLowerCase().includes(q)
  ).slice(0, 4);

  const go = (path) => {
    setSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
      <div
        className="fixed inset-0 bg-[#0B2E33]/55 backdrop-blur-xs"
        onClick={() => setSearchOpen(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick search"
        className="relative z-10 w-full max-w-xl bg-white rounded-3xl border border-[#E4E6E1] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E4E6E1]">
          <Search className="w-5 h-5 text-[#42AF90]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Manali, Spiti, Kedarnath, honeymoon..."
            className="w-full text-sm sm:text-base focus:outline-none text-[#151A18] placeholder:text-[#55615E]/70"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#EEF3EF] cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#55615E] px-2 mb-2">
              Tour Packages
            </p>
            {matchedPackages.length === 0 ? (
              <p className="text-sm text-[#55615E] px-2">No matching packages.</p>
            ) : (
              <div className="space-y-1">
                {matchedPackages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => go(`/packages/${p.id}`)}
                    className="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-[#EEF3EF] text-left transition-colors cursor-pointer"
                  >
                    <img
                      src={p.image}
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                      className="w-12 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#151A18] truncate">{p.title}</p>
                      <p className="text-xs text-[#55615E]">
                        {p.state} · {p.durationLabel}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#0B2E33] shrink-0">
                      {formatINR(p.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#55615E] px-2 mb-2">
              Popular Destinations
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {matchedDests.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => go(`/destinations/${d.id}`)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#EEF3EF] text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-sm text-[#151A18]">
                    <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
                    {d.name}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#55615E]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 w-full max-w-sm">
      <div className="flex items-center gap-2.5 rounded-full bg-[#0B2E33] text-white px-5 py-3 shadow-xl text-sm font-medium justify-center">
        {toast.tone === 'info' ? (
          <Info className="w-4 h-4 text-[#5FD3B1] shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#5FD3B1] shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

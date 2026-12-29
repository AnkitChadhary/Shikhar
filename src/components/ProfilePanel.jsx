import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Loader2,
  Mail,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { COUNTRY_CODES, EMAIL_REGEX, formatPhoneDisplay, normalizeToE164 } from '../utils/phone.js';
import OtpInputs, { OTP_LENGTH } from './OtpInputs.jsx';

const RESEND_COOLDOWN_SECONDS = 60;

function formatLinkingError(err, kind) {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  const label = kind === 'phone' ? 'mobile number' : 'email address';

  if (
    code === 'email_exists' ||
    code === 'phone_exists' ||
    msg.includes('already been registered') ||
    msg.includes('already registered') ||
    msg.includes('already exists') ||
    msg.includes('duplicate')
  ) {
    return `This ${label} is already linked to another Shikhar account. To protect your bookings, accounts are never merged or overwritten automatically. Sign in with that ${label} to view its trips.`;
  }
  if (err?.status === 429 || msg.includes('rate limit') || msg.includes('security purposes')) {
    return 'Too many requests. Please wait a minute before trying again.';
  }
  if (kind === 'phone' && (msg.includes('phone provider') || code === 'phone_provider_disabled')) {
    return 'Mobile OTP is not enabled yet in Supabase. Enable Phone Auth and configure a test number in your Supabase dashboard.';
  }
  if (msg.includes('expired')) {
    return 'This verification code has expired. Please request a new code.';
  }
  if (msg.includes('invalid') || msg.includes('token')) {
    return 'Incorrect verification code. Please check and try again.';
  }
  return err?.message || `Could not update your ${label}. Please try again.`;
}

export default function ProfilePanel() {
  const {
    user,
    openAuthModal,
    updateProfileName,
    requestLinkPhone,
    confirmLinkPhone,
    requestLinkEmail,
    refreshAuthUser,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [savingName, setSavingName] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Secure phone linking / update flow
  const [showPhoneForm, setShowPhoneForm] = useState(false);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [pendingPhone, setPendingPhone] = useState('');
  const [phoneOtpDigits, setPhoneOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [phoneStep, setPhoneStep] = useState('idle'); // 'idle' | 'verify'
  const [phoneCooldown, setPhoneCooldown] = useState(0);
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  // Secure email linking / update flow
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullName(user.name || '');
    setCity(user.city || '');
  }, [user?.id, user?.name, user?.city]);

  useEffect(() => {
    if (phoneCooldown <= 0) return undefined;
    const t = window.setInterval(() => {
      setPhoneCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phoneCooldown]);

  if (!user) {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E6E1] p-10 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#0B2E33]">Sign in to manage your profile</h2>
        <p className="text-sm text-[#55615E] max-w-md mx-auto">
          Verify with Email OTP or Mobile OTP to access your profile, bookings, and saved trips.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('/journeys?tab=profile')}
          className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold cursor-pointer"
        >
          Continue to Sign In
        </button>
      </div>
    );
  }

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      showToast('Please enter a valid full name.', 'info');
      return;
    }
    setSavingName(true);
    try {
      await updateProfileName({ fullName, city });
      showToast('Profile updated');
    } catch (err) {
      showToast(err?.message || 'Could not update profile', 'info');
    } finally {
      setSavingName(false);
    }
  };

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    try {
      await refreshAuthUser();
      showToast('Verification status refreshed.');
    } catch {
      showToast('Could not refresh status right now.', 'info');
    } finally {
      setRefreshing(false);
    }
  };

  const handleStartPhoneLink = async (e) => {
    e?.preventDefault();
    if (phoneBusy) return;
    setPhoneError('');
    const parsed = normalizeToE164(countryCode, phoneInput);
    if (!parsed.valid) {
      setPhoneError(parsed.error);
      return;
    }
    if (user.phoneVerified && parsed.e164 === user.phone) {
      setPhoneError('This mobile number is already verified on your account.');
      return;
    }
    setPhoneBusy(true);
    try {
      await requestLinkPhone(parsed.e164);
      setPendingPhone(parsed.e164);
      setPhoneOtpDigits(Array(OTP_LENGTH).fill(''));
      setPhoneStep('verify');
      setPhoneCooldown(RESEND_COOLDOWN_SECONDS);
      showToast('Verification code sent to your mobile number.');
    } catch (err) {
      setPhoneError(formatLinkingError(err, 'phone'));
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleResendPhoneLinkOtp = async () => {
    if (phoneCooldown > 0 || phoneBusy || !pendingPhone) return;
    setPhoneError('');
    setPhoneBusy(true);
    try {
      await requestLinkPhone(pendingPhone);
      setPhoneOtpDigits(Array(OTP_LENGTH).fill(''));
      setPhoneCooldown(RESEND_COOLDOWN_SECONDS);
      showToast('A fresh verification code has been requested.');
    } catch (err) {
      setPhoneError(formatLinkingError(err, 'phone'));
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleVerifyPhoneLink = async (overrideToken) => {
    if (phoneBusy) return;
    const token = typeof overrideToken === 'string' ? overrideToken : phoneOtpDigits.join('');
    if (token.length !== OTP_LENGTH) {
      setPhoneError('Please enter all 6 digits.');
      return;
    }
    setPhoneError('');
    setPhoneBusy(true);
    try {
      await confirmLinkPhone({ phone: pendingPhone, token });
      setPhoneStep('idle');
      setShowPhoneForm(false);
      setPhoneInput('');
      setPendingPhone('');
      setPhoneOtpDigits(Array(OTP_LENGTH).fill(''));
      showToast('Mobile number verified and linked to your account!');
    } catch (err) {
      setPhoneError(formatLinkingError(err, 'phone'));
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleLinkEmail = async (e) => {
    e.preventDefault();
    if (emailBusy) return;
    setEmailError('');
    setEmailMsg('');
    const clean = emailInput.trim().toLowerCase();
    if (!EMAIL_REGEX.test(clean)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    if (user.emailVerified && clean === user.email.toLowerCase()) {
      setEmailError('This email address is already verified on your account.');
      return;
    }
    setEmailBusy(true);
    try {
      await requestLinkEmail(clean);
      setEmailInput('');
      setEmailMsg(
        'Verification link sent. Open the email confirmation link to verify and link this address, then click Refresh Status.'
      );
    } catch (err) {
      setEmailError(formatLinkingError(err, 'email'));
    } finally {
      setEmailBusy(false);
    }
  };

  const emailFormOpen = !user.emailVerified || showEmailForm;
  const phoneFormOpen = !user.phoneVerified || showPhoneForm || phoneStep === 'verify';

  return (
    <div className="space-y-6">
      {/* Linked Login Methods Overview */}
      <div className="bg-white rounded-3xl border border-[#E4E6E1] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#0B2E33]">Your Verified Login Methods</h2>
          <p className="text-xs text-[#55615E]">
            Sign in repeatedly anytime with any verified method below — all access the same account
            and bookings.
          </p>
          <div className="flex flex-wrap gap-2 pt-1.5 text-xs">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
                user.emailVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#FAF9F5] border border-[#E4E6E1] text-[#55615E]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Email OTP: {user.emailVerified ? 'Verified' : 'Not linked'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
                user.phoneVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#FAF9F5] border border-[#E4E6E1] text-[#55615E]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Mobile OTP: {user.phoneVerified ? 'Verified' : 'Not linked'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefreshStatus}
          disabled={refreshing}
          className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-full border border-[#E4E6E1] hover:bg-[#EEF3EF] px-4 py-2 text-xs font-semibold text-[#0B2E33] cursor-pointer whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Status
        </button>
      </div>

      {/* Basic Profile Info */}
      <form
        onSubmit={handleSaveName}
        className="bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-8 space-y-4"
      >
        <h2 className="text-xl font-bold text-[#0B2E33]">Profile Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-fullname" className="block text-xs font-semibold mb-1.5">
              Full Name *
            </label>
            <input
              id="profile-fullname"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            />
          </div>
          <div>
            <label htmlFor="profile-city" className="block text-xs font-semibold mb-1.5">
              City (optional)
            </label>
            <input
              id="profile-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Delhi / Mumbai"
              className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingName}
          className="inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
        >
          {savingName && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Profile
        </button>
      </form>

      {/* Verified Contact Methods & Secure Linking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Email Verification / Linking / Update */}
        <div className="bg-white rounded-3xl border border-[#E4E6E1] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Mail className="w-5 h-5 text-[#42AF90] shrink-0" />
              <div className="min-w-0">
                <h3 className="font-bold text-[#0B2E33] text-sm">Email Address</h3>
                <p className="text-xs text-[#55615E] break-all">
                  {user.emailVerified
                    ? user.email
                    : user.contactEmail
                      ? `${user.contactEmail} (contact only)`
                      : 'No email linked'}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                user.emailVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : user.contactEmail
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-[#FAF9F5] border border-[#E4E6E1] text-[#55615E]'
              }`}
            >
              {user.emailVerified ? (
                <>
                  <BadgeCheck className="w-3.5 h-3.5" /> Verified
                </>
              ) : user.contactEmail ? (
                'Unverified'
              ) : (
                'Not linked'
              )}
            </span>
          </div>

          {user.emailVerified && !showEmailForm && (
            <button
              type="button"
              onClick={() => {
                setEmailError('');
                setEmailMsg('');
                setShowEmailForm(true);
              }}
              className="text-xs font-semibold text-[#134E4A] hover:underline cursor-pointer"
            >
              Update email address
            </button>
          )}

          {emailFormOpen && (
            <form onSubmit={handleLinkEmail} noValidate className="space-y-3 pt-2 border-t border-[#E4E6E1]">
              {!user.emailVerified && user.contactEmail && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  This email is saved for contact only and cannot be used to sign in until verified
                  via Supabase.
                </p>
              )}
              {emailError && (
                <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {emailError}
                </p>
              )}
              {emailMsg && (
                <p role="status" className="text-xs text-[#134E4A] bg-[#EEF3EF] border border-[#42AF90]/35 rounded-xl px-3 py-2">
                  {emailMsg}
                </p>
              )}
              <label htmlFor="link-email-input" className="block text-xs font-medium text-[#151A18]">
                {user.emailVerified ? 'New email address (requires verification)' : 'Add & verify email address'}
              </label>
              <div className="flex gap-2">
                <input
                  id="link-email-input"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  placeholder={user.contactEmail || 'you@example.com'}
                  className="flex-1 min-w-0 rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                />
                <button
                  type="submit"
                  disabled={emailBusy}
                  className="rounded-full bg-[#0B2E33] hover:bg-[#134E4A] disabled:opacity-60 text-white px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {emailBusy ? 'Sending...' : 'Send Link'}
                </button>
              </div>
              {user.emailVerified && (
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailForm(false);
                    setEmailInput('');
                    setEmailError('');
                    setEmailMsg('');
                  }}
                  className="text-xs text-[#55615E] hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </form>
          )}
        </div>

        {/* Mobile Verification / Linking / Update */}
        <div className="bg-white rounded-3xl border border-[#E4E6E1] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Smartphone className="w-5 h-5 text-[#42AF90] shrink-0" />
              <div className="min-w-0">
                <h3 className="font-bold text-[#0B2E33] text-sm">Mobile Number</h3>
                <p className="text-xs text-[#55615E]">
                  {user.phoneVerified
                    ? formatPhoneDisplay(user.phone)
                    : user.contactPhone
                      ? `${formatPhoneDisplay(user.contactPhone)} (contact only)`
                      : 'No mobile number linked'}
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                user.phoneVerified
                  ? 'bg-emerald-100 text-emerald-800'
                  : user.contactPhone
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-[#FAF9F5] border border-[#E4E6E1] text-[#55615E]'
              }`}
            >
              {user.phoneVerified ? (
                <>
                  <BadgeCheck className="w-3.5 h-3.5" /> Verified
                </>
              ) : user.contactPhone ? (
                'Unverified'
              ) : (
                'Not linked'
              )}
            </span>
          </div>

          {user.phoneVerified && !phoneFormOpen && (
            <button
              type="button"
              onClick={() => {
                setPhoneError('');
                setShowPhoneForm(true);
              }}
              className="text-xs font-semibold text-[#134E4A] hover:underline cursor-pointer"
            >
              Update mobile number
            </button>
          )}

          {phoneFormOpen && (
            <div className="pt-2 border-t border-[#E4E6E1] space-y-3">
              {!user.phoneVerified && user.contactPhone && phoneStep === 'idle' && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  This mobile number is saved for contact only and cannot be used to sign in until
                  verified via OTP.
                </p>
              )}
              {phoneError && (
                <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {phoneError}
                </p>
              )}

              {phoneStep === 'idle' ? (
                <form onSubmit={handleStartPhoneLink} noValidate className="space-y-2.5">
                  <label htmlFor="link-phone-input" className="block text-xs font-medium text-[#151A18]">
                    {user.phoneVerified ? 'New mobile number (requires OTP)' : 'Add & verify mobile number'}
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-2.5 py-2 text-xs font-semibold"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                    <input
                      id="link-phone-input"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                    <button
                      type="submit"
                      disabled={phoneBusy}
                      className="rounded-full bg-[#0B2E33] hover:bg-[#134E4A] disabled:opacity-60 text-white px-4 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      {phoneBusy ? 'Sending...' : 'Send OTP'}
                    </button>
                  </div>
                  {user.phoneVerified && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowPhoneForm(false);
                        setPhoneInput('');
                        setPhoneError('');
                      }}
                      className="text-xs text-[#55615E] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerifyPhoneLink();
                  }}
                  className="space-y-3"
                >
                  <p className="text-xs text-[#55615E]">
                    Enter the 6-digit OTP sent to <strong>{formatPhoneDisplay(pendingPhone)}</strong>
                  </p>
                  <OtpInputs
                    digits={phoneOtpDigits}
                    setDigits={setPhoneOtpDigits}
                    disabled={phoneBusy}
                    onComplete={(code) => handleVerifyPhoneLink(code)}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={phoneBusy || phoneOtpDigits.join('').length !== OTP_LENGTH}
                      className="rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      {phoneBusy ? 'Verifying...' : 'Confirm & Link'}
                    </button>
                    <button
                      type="button"
                      disabled={phoneCooldown > 0 || phoneBusy}
                      onClick={handleResendPhoneLinkOtp}
                      className="text-xs font-semibold text-[#134E4A] hover:underline disabled:text-[#55615E] disabled:no-underline px-2 py-1 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {phoneCooldown > 0 ? `Resend in ${phoneCooldown}s` : 'Resend OTP'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneStep('idle');
                        setPhoneError('');
                      }}
                      className="text-xs text-[#55615E] hover:underline px-2 py-1 cursor-pointer"
                    >
                      Change number
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Security Disclosure */}
      <div className="flex items-start gap-2.5 rounded-2xl bg-[#EEF3EF] border border-[#42AF90]/25 p-4 text-xs text-[#134E4A] leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-[#42AF90] shrink-0 mt-0.5" />
        <p>
          For your security, Shikhar never merges two separate accounts automatically and never
          overwrites an identifier already belonging to another account. Adding or updating an
          email or mobile number requires verification through Supabase Auth.
        </p>
      </div>
    </div>
  );
}

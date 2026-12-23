import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search, MapPin, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { DESTINATIONS } from '../data/destinations.js';
import { PACKAGES } from '../data/packages.js';
import { formatINR } from '../utils/format.js';

export function AuthModal() {
  const { authModal, setAuthModal, login, signup } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    setError('');
    setInfoMsg('');
  }, [authModal.open, authModal.mode]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && authModal.open) setAuthModal({ open: false, mode: 'login' });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModal.open, setAuthModal]);

  if (!authModal.open) return null;
  const isSignup = authModal.mode === 'signup';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError('');
    setInfoMsg('');
    setSubmitting(true);
    try {
      if (isSignup) {
        const res = await signup({ name, email, password });
        if (res?.needsConfirmation) {
          setInfoMsg('Account created! Please check your email inbox to confirm before signing in.');
          setPassword('');
        } else {
          setName('');
          setEmail('');
          setPassword('');
        }
      } else {
        await login({ email, password });
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#0B2E33]/55 backdrop-blur-xs"
        onClick={() => setAuthModal({ open: false, mode: 'login' })}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Account authentication"
        className="relative z-10 w-full max-w-md bg-[#FAF9F5] rounded-3xl border border-[#E4E6E1] shadow-2xl p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={() => setAuthModal({ open: false, mode: 'login' })}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#EEF3EF] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-2xl font-bold text-[#0B2E33]">
          {isSignup ? 'Create your account' : 'Welcome back'}
        </h3>
        <p className="text-sm text-[#55615E] mt-1">
          {isSignup
            ? 'Save your favourite trips and manage reservations effortlessly.'
            : 'Sign in to view your bookings and saved Himalayan itineraries.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="rounded-xl bg-[#EEF3EF] border border-[#42AF90]/40 px-3.5 py-2.5 text-xs text-[#0B2E33]">
              {infoMsg}
            </div>
          )}
          {isSignup && (
            <div>
              <label className="block text-xs font-medium text-[#151A18] mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Verma"
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#151A18] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#151A18] mb-1.5">Password</label>
            <input
              type="password"
              required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold transition-colors cursor-pointer"
        >
          {submitting ? 'Please wait...' : isSignup ? 'Sign up' : 'Login'}
        </button>
        <p className="text-[11px] text-center text-[#55615E]">
          Secured by Supabase Auth.
        </p>
        </form>

        <div className="mt-5 pt-4 border-t border-[#E4E6E1] text-center text-sm text-[#55615E]">
          {isSignup ? 'Already have an account? ' : 'New to Shikhar? '}
          <button
            type="button"
            onClick={() =>
              setAuthModal({ open: true, mode: isSignup ? 'login' : 'signup' })
            }
            className="font-semibold text-[#134E4A] hover:underline cursor-pointer"
          >
            {isSignup ? 'Login' : 'Sign up'}
          </button>
        </div>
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
                  onClick={() => go(`/packages?q=${encodeURIComponent(d.name.split(' ')[0])}`)}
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

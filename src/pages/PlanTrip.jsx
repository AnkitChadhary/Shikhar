import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import PackageCard from '../components/PackageCard.jsx';
import { PACKAGES } from '../data/packages.js';
import { formatINR } from '../utils/format.js';
import { useApp } from '../context/AppContext.jsx';
import { submitTripEnquiry } from '../lib/api.js';

const VIBES = ['Honeymoon', 'Family', 'Adventure', 'Spiritual', 'Weekend', 'Luxury'];

export default function PlanTrip() {
  const { user, showToast } = useApp();
  const [step, setStep] = useState(1);
  const [stateChoice, setStateChoice] = useState('Both');
  const [vibe, setVibe] = useState('Honeymoon');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(18000);
  const [month, setMonth] = useState('February 2027');
  const [contactName, setContactName] = useState(user?.name || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [callbackSaved, setCallbackSaved] = useState(false);

  const matches = useMemo(() => {
    const scored = PACKAGES.map((pkg) => {
      let score = 0;
      if (stateChoice === 'Both' || pkg.state === stateChoice) score += 3;
      if (pkg.category.includes(vibe)) score += 3;
      if (pkg.price <= budget) score += 2;
      return { pkg, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.pkg);
    return scored;
  }, [stateChoice, vibe, budget]);

  const handleCallback = async (e) => {
    e.preventDefault();
    if (!contactPhone.trim()) return;
    setSubmitError('');
    setSubmitting(true);
    try {
      await submitTripEnquiry({
        userId: user?.id || null,
        name: contactName,
        email: contactEmail,
        phone: contactPhone,
        region: stateChoice,
        travelStyle: vibe,
        travelersCount: travelers,
        budgetPerPerson: budget,
        preferredMonth: month,
        matchedPackageIds: matches.map((m) => m.id),
        source: 'trip_planner',
      });
      setCallbackSaved(true);
      showToast('Enquiry saved! Our Manali desk will reach out.');
    } catch (err) {
      setSubmitError(err?.message || 'Could not save your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EF] text-[#134E4A] px-3.5 py-1 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[#42AF90]" />
          Interactive Trip Planner
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-3">
          Craft your ideal <span className="italic">mountain getaway</span>
        </h1>
        <p className="text-[#55615E] mt-2 text-base">
          Answer 3 simple questions and we’ll match the best routes for your trip.
        </p>
      </div>

      {/* Progress dots */}
      <div className="mt-8 flex items-center justify-center gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`h-2 rounded-full transition-all ${
              s === step ? 'w-10 bg-[#42AF90]' : s < step ? 'w-5 bg-[#0B2E33]' : 'w-5 bg-[#E4E6E1]'
            }`}
          />
        ))}
      </div>

      {/* Wizard Card */}
      <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-6 sm:p-10">
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-[#151A18]">1. Which region calls to you?</h2>
            <p className="text-sm text-[#55615E] mt-1">Choose one state or combine both.</p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['Himachal Pradesh', 'Uttarakhand', 'Both'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStateChoice(opt)}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer ${
                    stateChoice === opt
                      ? 'border-[#42AF90] bg-[#EEF3EF] ring-2 ring-[#42AF90]/25'
                      : 'border-[#E4E6E1] hover:border-[#42AF90]/60'
                  }`}
                >
                  <p className="font-bold text-[#0B2E33]">{opt === 'Both' ? 'Both States' : opt}</p>
                  <p className="text-xs text-[#55615E] mt-1">
                    {opt === 'Himachal Pradesh'
                      ? 'Manali, Spiti, Shimla, Kasol'
                      : opt === 'Uttarakhand'
                        ? 'Rishikesh, Kedarnath, Nainital, Auli'
                        : 'Combine the best valleys in one loop'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-[#151A18]">2. What kind of trip feels right?</h2>
            <p className="text-sm text-[#55615E] mt-1">Select your favourite travel style.</p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {VIBES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVibe(v)}
                  className={`p-4 rounded-2xl border font-semibold text-sm transition-all cursor-pointer ${
                    vibe === v
                      ? 'border-[#42AF90] bg-[#0B2E33] text-white'
                      : 'border-[#E4E6E1] text-[#151A18] hover:border-[#42AF90]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#151A18]">3. Budget &amp; group details</h2>
              <p className="text-sm text-[#55615E] mt-1">We’ll prioritise trips within your range.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-[#151A18] mb-2">
                  Target Budget per Person: <span className="text-[#42AF90]">{formatINR(budget)}</span>
                </label>
                <input
                  type="range"
                  min={7000}
                  max={25000}
                  step={1000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-[#42AF90]"
                />
                <div className="flex justify-between text-[11px] text-[#55615E] mt-1">
                  <span>₹7,000</span>
                  <span>₹25,000+</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#151A18] mb-2">
                  Number of Travelers
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                    className="w-10 h-10 rounded-full border border-[#E4E6E1] font-bold hover:bg-[#EEF3EF] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="text-lg font-bold w-8 text-center">{travelers}</span>
                  <button
                    type="button"
                    onClick={() => setTravelers((t) => Math.min(20, t + 1))}
                    className="w-10 h-10 rounded-full border border-[#E4E6E1] font-bold hover:bg-[#EEF3EF] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#151A18] mb-2">
                  Preferred Travel Month
                </label>
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full sm:w-72 rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                >
                  {[
                    'January 2027',
                    'February 2027',
                    'March 2027',
                    'April 2027',
                    'May 2027',
                    'June 2027',
                    'September 2027',
                    'October 2027',
                  ].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B2E33]">Your curated matches</h2>
                <p className="text-sm text-[#55615E] mt-1">
                  {stateChoice} · {vibe} · {travelers} {travelers === 1 ? 'traveler' : 'travelers'} ·{' '}
                  {month} · up to {formatINR(budget)}/person
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm font-semibold text-[#134E4A] hover:underline cursor-pointer"
              >
                Edit preferences
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {matches.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>

            {/* Optional custom callback box */}
            <div className="mt-8 rounded-2xl bg-[#EEF3EF] p-5 sm:p-6">
              {callbackSaved ? (
                <div className="flex items-center gap-3 text-[#0B2E33]">
                  <CheckCircle2 className="w-6 h-6 text-[#42AF90] shrink-0" />
                  <div>
                    <p className="font-bold">Custom itinerary request received!</p>
                    <p className="text-sm text-[#55615E]">
                      Our Manali planner will call/WhatsApp {contactPhone} with a personalised PDF.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCallback} className="space-y-4">
                  <div>
                    <p className="font-bold text-[#0B2E33]">Want a fully custom day-by-day plan?</p>
                    <p className="text-sm text-[#55615E]">
                      Leave your details — zero spam, just a friendly local planner from Manali.
                    </p>
                  </div>
                  {submitError && (
                    <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {submitError}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your Name (optional)"
                      className="rounded-full border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="rounded-full border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="WhatsApp / +91 98XXX XXXXX *"
                      className="rounded-full border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-full bg-[#0B2E33] hover:bg-[#134E4A] disabled:opacity-60 text-white px-6 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {submitting ? 'Saving...' : 'Request Custom Plan'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step < 4 && (
          <div className="mt-8 pt-6 border-t border-[#E4E6E1] flex items-center justify-between">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55615E] disabled:opacity-30 hover:text-[#151A18] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold transition-colors cursor-pointer"
            >
              {step === 3 ? 'See My Matches' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[#55615E] mt-6">
        Or browse everything at once in{' '}
        <Link to="/packages" className="text-[#134E4A] font-semibold hover:underline">
          All Tour Packages
        </Link>
        .
      </p>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import FaqSection from '../components/FaqSection.jsx';
import { submitContactEnquiry } from '../lib/api.js';
import { useApp } from '../context/AppContext.jsx';
import { SITE_CONFIG, buildWhatsAppUrl } from '../config/site.js';

const DESTINATION_OPTIONS = [
  'Manali & Solang Valley',
  'Spiti Valley Circuit',
  'Shimla & Mashobra',
  'Kasol & Parvati Valley',
  'Dharamshala & Bir Billing',
  'Kinnaur & Chitkul',
  'Kedarnath & Chardham',
  'Rishikesh River Retreat',
  'Nainital & Bhimtal',
  'Auli & Chopta Trek',
  'Mussoorie & Landour',
  'Valley of Flowers',
  'Both Himachal & Uttarakhand',
];

export default function Contact() {
  const { user, showToast } = useApp();
  const [searchParams] = useSearchParams();
  const prefillDest = searchParams.get('destination') || '';
  const prefillPkg = searchParams.get('package') || '';

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState(
    DESTINATION_OPTIONS.find((d) =>
      prefillDest ? d.toLowerCase().includes(prefillDest.toLowerCase()) : false
    ) || 'Manali & Solang Valley'
  );
  const [travelDate, setTravelDate] = useState('');
  const [groupSize, setGroupSize] = useState('2');
  const [message, setMessage] = useState(
    prefillPkg ? `Hi, I would like to enquire about the "${prefillPkg}" package.` : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefillPkg && !message) {
      setMessage(`Hi, I would like to enquire about the "${prefillPkg}" package.`);
    }
  }, [prefillPkg]);

  const validate = () => {
    const errs = {};
    if (!name.trim() || name.trim().length < 2) errs.name = 'Please enter your full name.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone.trim() || phoneDigits.length < 10) {
      errs.phone = 'Please enter a valid 10-digit phone or WhatsApp number.';
    }
    const count = Number(groupSize);
    if (!Number.isFinite(count) || count < 1 || count > 100) {
      errs.groupSize = 'Enter between 1 and 100 travellers.';
    }
    if (!message.trim() || message.trim().length < 5) {
      errs.message = 'Please share a short message about your trip.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await submitContactEnquiry({
        userId: user?.id || null,
        name,
        email,
        phone,
        destinationInterest: destination,
        travelDates: travelDate || null,
        groupSize,
        message,
        source: prefillPkg ? 'package_enquiry' : 'contact_page',
      });
      setSubmitted(true);
      showToast('Enquiry sent! Our team will respond shortly.');
    } catch (err) {
      setError(
        err?.message || 'Could not submit your enquiry right now. Please try again or use WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = `Hi Shikhar team, I'm ${name || 'planning a trip'} interested in ${destination}${
    travelDate ? ` around ${travelDate}` : ''
  } for ${groupSize || 2} travellers.${prefillPkg ? ` Package: ${prefillPkg}.` : ''}`;

  return (
    <div>
      <Seo
        title="Contact Us & Tour Enquiry"
        description="Send a tour enquiry for Himachal Pradesh or Uttarakhand trips. Reach our Manali & Shimla team by form, email, phone, or WhatsApp."
        path="/contact"
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#134E4A]">
            Get in Touch
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-2">
            Talk to our <span className="italic">Himalayan desk</span>
          </h1>
          <p className="text-[#55615E] mt-3 text-base">
            Questions about routes, family pacing, Kedarnath permits, or a custom honeymoon? Drop
            your details below or message us directly on WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-6 sm:p-8">
            {submitted ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
                  <CheckCircle2 aria-hidden="true" className="w-8 h-8 text-[#42AF90]" />
                </div>
                <h2 className="font-editorial text-3xl font-semibold text-[#0B2E33]">
                  Enquiry received!
                </h2>
                <p className="text-sm text-[#55615E] max-w-md mx-auto">
                  Thank you, <strong>{name}</strong>. Your enquiry for{' '}
                  <strong>{destination}</strong> has been saved, and our team will contact you on{' '}
                  <strong>{phone || email}</strong>.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                      setTravelDate('');
                    }}
                    className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
                  >
                    Send another enquiry
                  </button>
                  <a
                    href={buildWhatsAppUrl(waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#0B2E33]/20 px-5 py-2.5 text-sm font-semibold text-[#0B2E33] hover:bg-[#EEF3EF]"
                  >
                    <MessageCircle aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    Continue on WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <h2 className="text-xl font-bold text-[#0B2E33]">Send an Enquiry</h2>

                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                      }}
                      placeholder="e.g. Neha Kapoor"
                      aria-invalid={Boolean(fieldErrors.name)}
                      className={`w-full rounded-xl border bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90] ${
                        fieldErrors.name ? 'border-rose-400' : 'border-[#E4E6E1]'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="text-xs text-rose-600 mt-1">{fieldErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      className={`w-full rounded-xl border bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90] ${
                        fieldErrors.email ? 'border-rose-400' : 'border-[#E4E6E1]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="text-xs text-rose-600 mt-1">{fieldErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                      }}
                      placeholder="+91 98XXX XXXXX"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className={`w-full rounded-xl border bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90] ${
                        fieldErrors.phone ? 'border-rose-400' : 'border-[#E4E6E1]'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="text-xs text-rose-600 mt-1">{fieldErrors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="contact-dest"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Destination
                    </label>
                    <select
                      id="contact-dest"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    >
                      {DESTINATION_OPTIONS.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-date"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Preferred Travel Date
                    </label>
                    <input
                      id="contact-date"
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-group"
                      className="block text-xs font-semibold text-[#151A18] mb-1.5"
                    >
                      Number of Travellers *
                    </label>
                    <input
                      id="contact-group"
                      type="number"
                      min={1}
                      max={100}
                      value={groupSize}
                      onChange={(e) => {
                        setGroupSize(e.target.value);
                        if (fieldErrors.groupSize) setFieldErrors((p) => ({ ...p, groupSize: '' }));
                      }}
                      aria-invalid={Boolean(fieldErrors.groupSize)}
                      className={`w-full rounded-xl border bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90] ${
                        fieldErrors.groupSize ? 'border-rose-400' : 'border-[#E4E6E1]'
                      }`}
                    />
                    {fieldErrors.groupSize && (
                      <p className="text-xs text-rose-600 mt-1">{fieldErrors.groupSize}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#151A18] mb-1.5"
                  >
                    Additional Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: '' }));
                    }}
                    placeholder="Tell us your pickup city, hotel preference, senior/kid requirements, or any special requests..."
                    aria-invalid={Boolean(fieldErrors.message)}
                    className={`w-full rounded-xl border bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90] ${
                      fieldErrors.message ? 'border-rose-400' : 'border-[#E4E6E1]'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p className="text-xs text-rose-600 mt-1">{fieldErrors.message}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-7 py-3.5 text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send aria-hidden="true" className="w-4 h-4" />
                    )}
                    {submitting ? 'Saving Enquiry...' : 'Submit Enquiry'}
                  </button>

                  <a
                    href={buildWhatsAppUrl(waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0B2E33]/20 bg-white hover:bg-[#EEF3EF] text-[#0B2E33] px-6 py-3.5 text-sm font-semibold transition-colors"
                  >
                    <MessageCircle aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    WhatsApp Enquiry
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Contact Info Sidebar */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-[#0B2E33] text-white rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-editorial text-2xl font-semibold">Local offices in the hills</h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Every enquiry goes straight to our planners based in Himachal Pradesh—not a call
                center.
              </p>
              <ul className="space-y-4 text-sm text-white/90 pt-2">
                <li className="flex items-start gap-3">
                  <MapPin aria-hidden="true" className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Manali HQ</p>
                    <p className="text-white/80">{SITE_CONFIG.address}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone aria-hidden="true" className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{SITE_CONFIG.phoneDisplay}</p>
                    <p className="text-white/80">{SITE_CONFIG.hours}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail aria-hidden="true" className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                  <a href={`mailto:${SITE_CONFIG.email}`} className="hover:underline">
                    {SITE_CONFIG.email}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle aria-hidden="true" className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                  <a
                    href={buildWhatsAppUrl(waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    Chat on WhatsApp (sample placeholder number)
                  </a>
                </li>
              </ul>
              {SITE_CONFIG.isSampleContact && (
                <p className="text-[11px] text-white/60 pt-2 border-t border-white/10">
                  Note: Update phone &amp; WhatsApp in <code>src/config/site.js</code> with your
                  verified business number before production launch.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>

      <FaqSection />
    </div>
  );
}

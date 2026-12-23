import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { submitContactEnquiry } from '../lib/api.js';
import { useApp } from '../context/AppContext.jsx';

export default function Contact() {
  const { user, showToast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('Manali & Solang Valley');
  const [travelDates, setTravelDates] = useState('');
  const [groupSize, setGroupSize] = useState('2');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitContactEnquiry({
        userId: user?.id || null,
        name,
        email,
        phone,
        destinationInterest: destination,
        travelDates,
        groupSize,
        message,
        source: 'contact_page',
      });
      setSubmitted(true);
      showToast('Enquiry sent! Our team will respond shortly.');
    } catch (err) {
      setError(err?.message || 'Could not submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
          Get in Touch
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-2">
          Talk to our <span className="italic">Himalayan desk</span>
        </h1>
        <p className="text-[#55615E] mt-3 text-base">
          Have a question about routes, family pacing, Kedarnath permits, or a custom honeymoon?
          Drop your details below and we’ll save your request directly with our team.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-6 sm:p-8">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-[#42AF90]" />
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#0B2E33]">
                Enquiry received!
              </h2>
              <p className="text-sm text-[#55615E] max-w-md mx-auto">
                Thank you, <strong>{name}</strong>. We’ve saved your enquiry for{' '}
                <strong>{destination}</strong> and our Manali team will reach out on{' '}
                <strong>{phone || email}</strong> shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                  setTravelDates('');
                }}
                className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-[#0B2E33]">Send an Enquiry</h2>

              {error && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Neha Kapoor"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Destination of Interest
                  </label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  >
                    <option>Manali &amp; Solang Valley</option>
                    <option>Spiti Valley Circuit</option>
                    <option>Shimla &amp; Mashobra</option>
                    <option>Kasol &amp; Parvati Valley</option>
                    <option>Dharamshala &amp; Bir Billing</option>
                    <option>Kedarnath &amp; Chardham</option>
                    <option>Rishikesh River Retreat</option>
                    <option>Nainital &amp; Bhimtal</option>
                    <option>Auli &amp; Chopta Trek</option>
                    <option>Both Himachal &amp; Uttarakhand</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Tentative Travel Dates
                  </label>
                  <input
                    value={travelDates}
                    onChange={(e) => setTravelDates(e.target.value)}
                    placeholder="e.g. 15–20 Feb 2027"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                    Group Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={groupSize}
                    onChange={(e) => setGroupSize(e.target.value)}
                    className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#151A18] mb-1.5">
                  How can we help? *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us your pickup city, hotel preference, senior/kid requirements, or any special requests..."
                  className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-7 py-3.5 text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Saving Enquiry...' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info Sidebar */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#0B2E33] text-white rounded-3xl p-6 sm:p-8 space-y-5">
            <h3 className="font-editorial text-2xl font-semibold">Local offices in the hills</h3>
            <p className="text-sm text-white/75 leading-relaxed">
              Every enquiry goes straight to our planners based in Himachal Pradesh—not a call
              center. Expect a calm, honest itinerary reply within 2 hours during IST working hours.
            </p>
            <ul className="space-y-4 text-sm text-white/90 pt-2">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Manali HQ</p>
                  <p className="text-white/75">Mall Road, Near Old Manali Bridge, HP 175131</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">+91 98160 44210</p>
                  <p className="text-white/75">Daily, 9:00 AM – 9:00 PM IST</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                <span>hello@shikhartours.in</span>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#5FD3B1] shrink-0 mt-0.5" />
                <span>Instant WhatsApp support on active trips</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

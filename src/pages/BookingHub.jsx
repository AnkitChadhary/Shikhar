import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Car,
  Check,
  Compass,
  Info,
  Map,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';

const PRIMARY_OPTIONS = [
  {
    id: 'packages',
    title: 'Ready-Made Tour Packages',
    badge: 'Fixed Itineraries · Quick Reserve',
    badgeClass: 'bg-[#EEF3EF] text-[#134E4A]',
    description:
      'Pick a thoughtfully paced Himachal or Uttarakhand itinerary with stays and sightseeing already arranged.',
    benefits: [
      'Handpicked stays & day-by-day plans included',
      'Transparent INR pricing with 20% token option',
      'Ideal for families, couples & weekend trips',
    ],
    cta: 'Continue',
    to: '/packages',
    icon: Map,
    featured: false,
  },
  {
    id: 'complete_trip',
    title: 'Customize Complete Trip',
    badge: 'Hotel Mandatory · Optional Add-ons',
    badgeClass: 'bg-white/15 text-[#5FD3B1] border border-white/20',
    description:
      'Build your own Himalayan journey from scratch with a required stay plus optional transport and a local guide.',
    benefits: [
      'Choose destination, dates & travelers',
      'Verified hotel & room selection required',
      'Add optional cab/SUV/bus or local guide',
    ],
    cta: 'Continue',
    to: '/plan?type=complete_trip',
    icon: Sparkles,
    featured: true,
  },
];

const STANDALONE_OPTIONS = [
  {
    id: 'hotel_only',
    title: 'Hotel Only',
    badge: 'Hotel Required',
    description:
      'Request a standalone Himalayan stay, resort, or homestay without booking transport or a guide.',
    benefits: [
      'Filter by budget & accommodation type',
      'Room capacity checked automatically',
      'Admin-confirmed property availability',
    ],
    cta: 'Continue',
    to: '/plan?type=hotel_only',
    icon: Building2,
  },
  {
    id: 'transport_only',
    title: 'Transport Only',
    badge: 'No Hotel Needed',
    description:
      'Arrange reliable one-way or round-trip travel with Car, SUV, Tempo Traveller, or Bus.',
    benefits: [
      'One Way or Round Trip options',
      'Home pickup or designated hub',
      'Flexible return dates & locations',
    ],
    cta: 'Continue',
    to: '/plan?type=transport_only',
    icon: Car,
  },
  {
    id: 'guide_only',
    title: 'Tour Guide Only',
    badge: 'No Hotel Needed',
    description:
      'Request a local guide for sightseeing, cultural walks, nature trails, or trekking support.',
    benefits: [
      'Matched strictly to your destination',
      'Choose preferred language & dates',
      'Transparent estimated daily rates',
    ],
    cta: 'Continue',
    to: '/plan?type=guide_only',
    icon: Compass,
  },
];

export default function BookingHub() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Plan & Book Your Himalayan Journey"
        description="One unified hub to browse ready-made Himachal & Uttarakhand tour packages, customize a complete trip, or request standalone hotels, transport, or local guides."
        path="/book"
      />

      {/* Editorial Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EF] text-[#134E4A] px-3.5 py-1 text-xs font-semibold">
          <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
          Unified Booking Hub
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#0B2E33] leading-[1.08] mt-3">
          Plan &amp; Book Your <span className="italic font-normal">Himalayan Journey</span>
        </h1>
        <p className="text-[#55615E] mt-3.5 text-base sm:text-lg leading-relaxed">
          Choose how you want to travel. We&apos;ll help you plan the rest.
        </p>
      </div>

      {/* Primary Two Paths */}
      <section aria-label="Main booking options" className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {PRIMARY_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const dark = opt.featured;
          return (
            <article
              key={opt.id}
              className={`group rounded-3xl p-7 sm:p-8 flex flex-col justify-between border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                dark
                  ? 'bg-[#0B2E33] border-[#0B2E33] text-white'
                  : 'bg-white border-[#E4E6E1] text-[#151A18]'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      dark ? 'bg-white/12 text-[#5FD3B1]' : 'bg-[#EEF3EF] text-[#134E4A]'
                    }`}
                  >
                    <Icon aria-hidden="true" className="w-6 h-6" strokeWidth={1.8} />
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${opt.badgeClass}`}>
                    {opt.badge}
                  </span>
                </div>

                <h2
                  className={`font-editorial text-2xl sm:text-3xl font-semibold ${
                    dark ? 'text-white' : 'text-[#0B2E33]'
                  }`}
                >
                  {opt.title}
                </h2>
                <p
                  className={`mt-2.5 text-sm sm:text-[15px] leading-relaxed ${
                    dark ? 'text-white/82' : 'text-[#55615E]'
                  }`}
                >
                  {opt.description}
                </p>

                <ul className="mt-5 space-y-2.5 text-sm">
                  {opt.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className={`flex items-start gap-2.5 ${
                        dark ? 'text-white/90' : 'text-[#151A18]'
                      }`}
                    >
                      <Check
                        aria-hidden="true"
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          dark ? 'text-[#5FD3B1]' : 'text-[#42AF90]'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to={opt.to}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold transition-colors shadow-sm"
                >
                  {opt.cta}
                  <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                {dark && (
                  <span className="text-xs text-white/75 inline-flex items-center gap-1.5">
                    <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#5FD3B1]" />
                    No upfront payment
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Standalone Services Row */}
      <section aria-labelledby="standalone-heading" className="mt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
              Standalone Services
            </p>
            <h2 id="standalone-heading" className="text-2xl sm:text-3xl font-bold text-[#0B2E33] mt-1">
              Need just one service?
            </h2>
          </div>
          <p className="text-xs text-[#55615E]">
            Transport Only and Tour Guide Only do not require a hotel booking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STANDALONE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <article
                key={opt.id}
                className="group bg-white rounded-3xl border border-[#E4E6E1] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-[#42AF90]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center text-[#134E4A]">
                      <Icon aria-hidden="true" className="w-5 h-5" strokeWidth={1.8} />
                    </div>
                    <span className="rounded-full bg-[#FAF9F5] border border-[#E4E6E1] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#55615E]">
                      {opt.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0B2E33]">{opt.title}</h3>
                  <p className="mt-2 text-sm text-[#55615E] leading-relaxed">
                    {opt.description}
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-[#151A18]">
                    {opt.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2">
                        <Check
                          aria-hidden="true"
                          className="w-3.5 h-3.5 text-[#42AF90] shrink-0 mt-0.5"
                          strokeWidth={2.5}
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={opt.to}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#0B2E33]/20 bg-[#FAF9F5] hover:bg-[#0B2E33] hover:text-white hover:border-[#0B2E33] text-[#0B2E33] px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  {opt.cta}
                  <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Honest Communication & Returning Travelers Footer Note */}
      <div className="mt-10 rounded-3xl bg-[#EEF3EF]/80 border border-[#42AF90]/25 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3 text-xs sm:text-sm text-[#134E4A] max-w-2xl">
          <Info aria-hidden="true" className="w-5 h-5 text-[#42AF90] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>How custom requests work:</strong> Custom trips and standalone service
            submissions are saved as <strong>Pending booking requests</strong> (not instant
            confirmed reservations). Sample hotels and guides are clearly labeled demonstration
            profiles — our team verifies availability before any final confirmation or payment.
          </p>
        </div>
        <Link
          to="/journeys"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white border border-[#E4E6E1] hover:border-[#42AF90] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0B2E33] whitespace-nowrap transition-colors"
        >
          Track in Your Journeys
          <ArrowRight aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
        </Link>
      </div>
    </div>
  );
}

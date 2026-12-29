import React from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { SITE_CONFIG } from '../config/site.js';

export default function CancellationPolicy() {
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Cancellation & Refund Policy"
        description="Clear cancellation, 20% token reservation, and date rescheduling guidelines for Shikhar Himalayan Tours bookings."
        path="/cancellation-policy"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
        Booking Terms
      </p>
      <h1 className="font-editorial text-4xl font-semibold text-[#0B2E33] mt-2">
        Cancellation &amp; Refund Policy
      </h1>
      <p className="text-sm text-[#55615E] mt-2">Last updated: December 2026</p>

      <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-8 space-y-6 text-sm text-[#55615E] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">1. Date Rescheduling</h2>
          <p>
            Free date rescheduling is available up to <strong>14 days prior</strong> to your
            scheduled departure date, subject to hotel/transport availability and any peak-season
            fare difference.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">2. 20% Token Reservation</h2>
          <p>
            Guests who reserve with a 20% token deposit hold their chosen departure date and stay
            tier. The remaining 80% balance is payable before departure as communicated by our
            booking team.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">3. Cancellation Requests</h2>
          <p>
            Signed-in travelers can submit a cancellation from{' '}
            <Link to="/journeys" className="text-[#134E4A] font-semibold hover:underline">
              Your Journeys
            </Link>
            , or contact our team directly. Any applicable refund amounts depend on supplier
            commitments (hotels, camps, permits, and vehicle bookings) for your specific departure
            dates and will be confirmed in writing before processing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">4. Weather &amp; Mountain Conditions</h2>
          <p>
            In Himalayan regions, road closures or weather advisories can occasionally affect
            high-altitude routes (such as Spiti, Rohtang/Atal Tunnel, or Kedarnath). Where
            necessary, our team coordinates safe alternative routes, date adjustments, or
            pro-rated adjustments based on actual vendor recovery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">5. Questions &amp; Support</h2>
          <p>
            Reach our Manali desk at{' '}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-[#134E4A] font-semibold hover:underline">
              {SITE_CONFIG.email}
            </a>{' '}
            or {SITE_CONFIG.phoneDisplay} ({SITE_CONFIG.hours}).
          </p>
        </section>
      </div>
    </article>
  );
}

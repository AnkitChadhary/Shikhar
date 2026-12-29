import React from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { SITE_CONFIG } from '../config/site.js';

export default function PrivacyPolicy() {
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Privacy Policy"
        description="Read how Shikhar Himalayan Tours handles your enquiry details, bookings, and account information securely."
        path="/privacy"
      />
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
        Legal &amp; Trust
      </p>
      <h1 className="font-editorial text-4xl font-semibold text-[#0B2E33] mt-2">
        Privacy Policy
      </h1>
      <p className="text-sm text-[#55615E] mt-2">Last updated: December 2026</p>

      <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-8 space-y-6 text-sm text-[#55615E] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">1. Information We Collect</h2>
          <p>
            When you submit a tour enquiry, trip planner request, newsletter signup, or package
            reservation on {SITE_CONFIG.fullName}, we collect only the details you provide—such as
            your name, email address, phone/WhatsApp number, city, travel dates, group size, and
            trip preferences.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">2. How We Use Your Details</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>To respond to your enquiries and share curated itinerary options.</li>
            <li>To record and manage package reservations and travel requests.</li>
            <li>To authenticate accounts securely via Supabase Auth (password or Email OTP).</li>
            <li>To send seasonal updates only if you explicitly subscribe to the newsletter.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">3. Data Storage &amp; Security</h2>
          <p>
            Enquiries, reservations, and user accounts are stored in Supabase with Row Level
            Security (RLS) enabled so public visitors cannot view other travelers’ personal data.
            Verification codes (OTPs) are never stored in browser <code>localStorage</code>.
            Saved wishlist IDs and recent receipt previews may be cached locally in your browser
            for convenience.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">4. Third-Party Sharing</h2>
          <p>
            We do not sell your personal contact information. Details needed to fulfill your trip
            (such as hotel check-in or driver coordination) are shared strictly with confirmed
            local partners for your booking.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B2E33]">5. Contact for Data Requests</h2>
          <p>
            To update or request deletion of your personal data, reach us at{' '}
            <a href={`mailto:${SITE_CONFIG.email}`} className="text-[#134E4A] font-semibold hover:underline">
              {SITE_CONFIG.email}
            </a>{' '}
            or through our{' '}
            <Link to="/contact" className="text-[#134E4A] font-semibold hover:underline">
              Contact Us
            </Link>{' '}
            page.
          </p>
        </section>
      </div>
    </article>
  );
}

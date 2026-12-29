import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Briefcase, Calendar, Heart, MapPin, User } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { PACKAGES } from '../data/packages.js';
import PackageCard from '../components/PackageCard.jsx';
import ProfilePanel from '../components/ProfilePanel.jsx';
import MyTripRequestsSection from '../components/trip/MyTripRequestsSection.jsx';
import Seo from '../components/Seo.jsx';
import { formatINR, formatShortDate } from '../utils/format.js';

export default function YourJourneys() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const initialTab =
    requestedTab === 'wishlist' || requestedTab === 'profile' ? requestedTab : 'bookings';
  const [tab, setTab] = useState(initialTab);
  const { bookings, wishlist, payBalance, cancelBooking } = useApp();

  useEffect(() => {
    if (requestedTab === 'wishlist' || requestedTab === 'profile' || requestedTab === 'bookings') {
      setTab(requestedTab);
    }
  }, [requestedTab]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams(next === 'bookings' ? {} : { tab: next });
  };

  const savedPackages = PACKAGES.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Your Journeys & Saved Trips"
        description="Manage your Shikhar reservations and saved Himachal and Uttarakhand tour packages."
        path="/journeys"
        noIndex
      />
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
            Manage Trips
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-1">
            Your <span className="italic">Journeys</span>
          </h1>
        </div>

        {/* Simple tab switcher */}
        <div className="inline-flex bg-white border border-[#E4E6E1] rounded-full p-1 self-start sm:self-auto max-w-full">
          <button
            type="button"
            onClick={() => switchTab('bookings')}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'bookings' ? 'bg-[#0B2E33] text-white' : 'text-[#55615E]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => switchTab('wishlist')}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'wishlist' ? 'bg-[#0B2E33] text-white' : 'text-[#55615E]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Saved ({savedPackages.length})
          </button>
          <button
            type="button"
            onClick={() => switchTab('profile')}
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'profile' ? 'bg-[#0B2E33] text-white' : 'text-[#55615E]'
            }`}
          >
            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Profile
          </button>
        </div>
      </div>

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="mt-10 space-y-10">
          <section aria-labelledby="custom-requests-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="custom-requests-heading" className="text-xl font-bold text-[#0B2E33]">
                Custom Trip &amp; Standalone Service Requests
              </h2>
              <Link
                to="/plan"
                className="text-xs font-semibold text-[#134E4A] hover:underline"
              >
                + New Custom Request
              </Link>
            </div>
            <MyTripRequestsSection />
          </section>

          <section aria-labelledby="package-bookings-heading" className="space-y-4">
            <h2 id="package-bookings-heading" className="text-xl font-bold text-[#0B2E33]">
              Fixed Package Reservations ({bookings.length})
            </h2>
          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E4E6E1] p-12 text-center">
              <Briefcase className="w-10 h-10 text-[#42AF90] mx-auto mb-3" strokeWidth={1.5} />
              <h2 className="text-xl font-bold text-[#0B2E33]">No reservations yet</h2>
              <p className="text-sm text-[#55615E] mt-1 max-w-sm mx-auto">
                Explore Himachal &amp; Uttarakhand packages and reserve your seat with a 20% token.
              </p>
              <Link
                to="/packages"
                className="mt-6 inline-flex rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <article
                  key={b.id}
                  className="bg-white rounded-3xl border border-[#E4E6E1] p-4 sm:p-5 flex flex-col md:flex-row gap-5 items-start md:items-center"
                >
                  <img
                    src={b.image}
                    alt={b.packageTitle}
                    className="w-full md:w-44 h-36 md:h-32 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-[#55615E]">{b.id}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          b.status === 'Confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.status === 'Reserved' ? 'Reserved · Balance Due' : b.status}
                      </span>
                    </div>
                    <Link
                      to={`/packages/${b.packageId}`}
                      className="block text-lg font-bold text-[#0B2E33] hover:underline"
                    >
                      {b.packageTitle}
                    </Link>
                    <p className="text-xs sm:text-sm text-[#55615E] flex flex-wrap gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#42AF90]" />
                        {formatShortDate(b.departureDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
                        {b.state}
                      </span>
                      <span>
                        {b.adults} Adults{b.kids > 0 ? `, ${b.kids} Kids` : ''} · {b.tierLabel}
                      </span>
                    </p>
                  </div>

                  <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[#E4E6E1] shrink-0">
                    <div className="text-left md:text-right">
                      <p className="text-xs text-[#55615E]">Paid {formatINR(b.paidAmount)}</p>
                      {b.balanceDue > 0 && b.status !== 'Cancelled' ? (
                        <p className="text-sm font-bold text-amber-700">
                          Due: {formatINR(b.balanceDue)}
                        </p>
                      ) : (
                        <p className="text-sm font-bold text-[#0B2E33]">
                          Total: {formatINR(b.totalAmount)}
                        </p>
                      )}
                    </div>

                    {b.status !== 'Cancelled' && (
                      <div className="flex gap-2">
                        {b.balanceDue > 0 && (
                          <button
                            type="button"
                            onClick={() => payBalance(b.id)}
                            className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            Pay Balance
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => cancelBooking(b.id)}
                          className="rounded-full border border-[#E4E6E1] hover:bg-rose-50 text-rose-700 px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          </section>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div className="mt-10">
          {savedPackages.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E4E6E1] p-12 text-center">
              <Heart className="w-10 h-10 text-[#42AF90] mx-auto mb-3" strokeWidth={1.5} />
              <h2 className="text-xl font-bold text-[#0B2E33]">No saved trips yet</h2>
              <p className="text-sm text-[#55615E] mt-1">
                Tap the heart icon on any tour to keep it here for later.
              </p>
              <Link
                to="/packages"
                className="mt-6 inline-flex rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold"
              >
                Browse Tours
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      )}
      {/* Profile & Account Linking Tab */}
      {tab === 'profile' && (
        <div className="mt-10">
          <ProfilePanel />
        </div>
      )}
    </div>
  );
}

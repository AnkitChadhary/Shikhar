import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  MessageCircle,
  Mountain,
  Star,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import PackageCard from '../components/PackageCard.jsx';
import { DESTINATIONS } from '../data/destinations.js';
import { PACKAGES } from '../data/packages.js';
import { buildWhatsAppUrl } from '../config/site.js';
import { formatINR } from '../utils/format.js';

export default function DestinationDetail() {
  const { id } = useParams();
  const dest = DESTINATIONS.find((d) => d.id === id);

  if (!dest) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-20 text-center space-y-4">
        <Seo title="Destination Not Found" path={`/destinations/${id}`} noIndex />
        <h1 className="text-3xl font-bold text-[#0B2E33]">Destination not found</h1>
        <p className="text-[#55615E]">
          Browse all curated Himachal Pradesh and Uttarakhand destinations.
        </p>
        <Link
          to="/destinations"
          className="inline-flex rounded-full bg-[#42AF90] text-white px-6 py-3 text-sm font-semibold"
        >
          View All Destinations
        </Link>
      </div>
    );
  }

  const keyword = dest.name.split(' ')[0].toLowerCase();
  const matchingPackages = PACKAGES.filter(
    (p) =>
      p.title.toLowerCase().includes(keyword) ||
      p.locations.some((loc) => loc.toLowerCase().includes(keyword)) ||
      (dest.id === 'valley-of-flowers' && p.id === 'auli-chopta-alpine') ||
      (dest.id === 'kinnaur' && p.id === 'spiti-expedition')
  );

  const fallbackList =
    matchingPackages.length > 0
      ? matchingPackages
      : PACKAGES.filter((p) => p.state === dest.state || p.states?.includes(dest.state)).slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <Seo
        title={`${dest.name} (${dest.state}) Tour Guide & Packages`}
        description={`${dest.tagline}. Best season: ${dest.bestSeason}, ideal duration: ${dest.idealDays}. Explore tour packages starting from ${formatINR(dest.startingPrice)}.`}
        path={`/destinations/${dest.id}`}
        image={dest.image}
      />

      <Link
        to="/destinations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55615E] hover:text-[#0B2E33] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        All Destinations
      </Link>

      {/* Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#EEF3EF] shadow-md">
            <img
              src={dest.image}
              alt={`${dest.name} landscape in ${dest.state}`}
              width={1024}
              height={768}
              decoding="sync"
              fetchPriority="high"
              onError={(e) => {
                e.currentTarget.src = dest.fallbackImage;
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EF] px-3 py-1 text-xs font-semibold text-[#134E4A]">
            <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
            {dest.state}
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] leading-tight">
            {dest.name}
          </h1>
          <p className="text-[#55615E] text-base leading-relaxed">{dest.description}</p>

          <dl className="grid grid-cols-2 gap-3 text-sm pt-1">
            <div className="bg-white rounded-2xl border border-[#E4E6E1] p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-[#55615E] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#42AF90]" /> Best Season
              </dt>
              <dd className="font-semibold text-[#0B2E33] mt-1">{dest.bestSeason}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4E6E1] p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-[#55615E] flex items-center gap-1">
                <Mountain className="w-3.5 h-3.5 text-[#42AF90]" /> Altitude
              </dt>
              <dd className="font-semibold text-[#0B2E33] mt-1">{dest.altitude}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4E6E1] p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-[#55615E]">Ideal Stay</dt>
              <dd className="font-semibold text-[#0B2E33] mt-1">{dest.idealDays}</dd>
            </div>
            <div className="bg-white rounded-2xl border border-[#E4E6E1] p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-[#55615E] flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> Rating
              </dt>
              <dd className="font-semibold text-[#0B2E33] mt-1">
                {dest.rating} ({dest.reviews} reviews)
              </dd>
            </div>
          </dl>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#55615E] mb-2">
              Main Attractions
            </h2>
            <div className="flex flex-wrap gap-2">
              {dest.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full bg-[#EEF3EF] px-3 py-1 text-xs font-medium text-[#134E4A]"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/contact?destination=${encodeURIComponent(dest.name)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold transition-colors"
            >
              Enquire Now
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={buildWhatsAppUrl(`Hi Shikhar team, I want details for a ${dest.name} trip.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#0B2E33]/20 bg-white hover:bg-[#EEF3EF] text-[#0B2E33] px-5 py-3 text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#42AF90]" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>
      </div>

      {/* Related Packages */}
      <section className="mt-16 pt-12 border-t border-[#E4E6E1]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
              {matchingPackages.length > 0 ? 'Matching Tours' : `More in ${dest.state}`}
            </p>
            <h2 className="text-3xl font-bold text-[#151A18] mt-1">
              Packages covering {dest.name}
            </h2>
          </div>
          <Link
            to={`/packages?state=${encodeURIComponent(dest.state)}`}
            className="text-sm font-semibold text-[#134E4A] hover:underline"
          >
            View all {dest.state} tours
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fallbackList.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </section>
    </div>
  );
}

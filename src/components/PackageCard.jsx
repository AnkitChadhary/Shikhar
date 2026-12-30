import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin, MessageCircle, Star, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/format.js';

export default function PackageCard({ pkg }) {
  const { wishlist, toggleWishlist } = useApp();
  const isSaved = wishlist.includes(pkg.id);

  return (
    <article className="group bg-white rounded-3xl border border-[#E4E6E1] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF3EF]">
        <Link to={`/packages/${pkg.id}`} className="block w-full h-full" aria-label={`View details for ${pkg.title}`}>
          <img
            src={pkg.image}
            alt={`${pkg.title} — ${pkg.state} tour package`}
            width={960}
            height={720}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = '/images/hero-himalaya.webp';
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Subtle state badge */}
        <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-xs font-medium text-[#0B2E33] shadow-xs">
          <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
          {pkg.state}
        </span>

        {/* Save / wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(pkg.id)}
          aria-label={isSaved ? `Remove ${pkg.title} from saved trips` : `Save ${pkg.title}`}
          aria-pressed={isSaved}
          className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            aria-hidden="true"
            className={`w-4 h-4 transition-colors ${
              isSaved ? 'fill-rose-500 text-rose-500' : 'text-[#151A18]'
            }`}
          />
        </button>

        {/* Rating pill */}
        <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#0B2E33]/85 backdrop-blur-sm px-2.5 py-1 text-xs font-medium text-white">
          <Star aria-hidden="true" className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{pkg.rating}</span>
          <span className="text-white/75">({pkg.reviewsCount})</span>
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#55615E] mb-2">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
            {pkg.durationLabel}
          </span>
          <span aria-hidden="true" className="text-[#CBD2CE]">•</span>
          <span>From {pkg.pickupHub}</span>
        </div>

        <Link to={`/packages/${pkg.id}`} className="group/title">
          <h3 className="text-lg font-bold text-[#151A18] leading-snug group-hover/title:text-[#134E4A] transition-colors">
            {pkg.title}
          </h3>
        </Link>
        <p className="text-sm text-[#55615E] mt-1.5 line-clamp-2">{pkg.subtitle}</p>

        {/* Main attractions */}
        {pkg.locations?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 flex-1 content-start">
            {pkg.locations.slice(0, 3).map((loc) => (
              <span
                key={loc}
                className="rounded-full bg-[#EEF3EF] px-2.5 py-0.5 text-[11px] font-medium text-[#134E4A]"
              >
                {loc}
              </span>
            ))}
            {pkg.locations.length > 3 && (
              <span className="rounded-full bg-[#FAF9F5] border border-[#E4E6E1] px-2 py-0.5 text-[11px] text-[#55615E]">
                +{pkg.locations.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Price & Actions */}
        <div className="mt-5 pt-4 border-t border-[#E4E6E1] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#55615E]">Starting from</p>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-[#0B2E33]">{formatINR(pkg.price)}</span>
                {pkg.originalPrice > pkg.price && (
                  <span className="text-xs text-[#55615E] line-through">
                    {formatINR(pkg.originalPrice)}
                  </span>
                )}
              </div>
            </div>
            <span className="text-[11px] text-[#55615E]">per person</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/packages/${pkg.id}`}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              View Details
              <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
            </Link>
            <Link
              to={`/contact?destination=${encodeURIComponent(pkg.locations?.[0] || pkg.state)}&package=${encodeURIComponent(pkg.title)}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0B2E33]/20 bg-white hover:bg-[#EEF3EF] text-[#0B2E33] px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              <MessageCircle aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
              Enquire Now
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

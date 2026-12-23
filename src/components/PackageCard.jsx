import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, MapPin, Star, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/format.js';

export default function PackageCard({ pkg }) {
  const { wishlist, toggleWishlist } = useApp();
  const isSaved = wishlist.includes(pkg.id);

  return (
    <article className="group bg-white rounded-3xl border border-[#E4E6E1] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EEF3EF]">
        <Link to={`/packages/${pkg.id}`} className="block w-full h-full">
          <img
            src={pkg.image}
            alt={pkg.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/images/hero-himalaya.jpg';
            }}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Subtle state badge */}
        <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-sm px-3 py-1 text-xs font-medium text-[#0B2E33] shadow-xs">
          <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
          {pkg.state}
        </span>

        {/* Save / wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(pkg.id)}
          aria-label={isSaved ? 'Remove from saved' : 'Save package'}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/92 backdrop-blur-sm flex items-center justify-center shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isSaved ? 'fill-rose-500 text-rose-500' : 'text-[#151A18]'
            }`}
          />
        </button>

        {/* Rating pill */}
        <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-full bg-[#0B2E33]/80 backdrop-blur-sm px-2.5 py-1 text-xs font-medium text-white">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {pkg.rating}
          <span className="text-white/70">({pkg.reviewsCount})</span>
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs font-medium text-[#55615E] mb-2">
          <Clock className="w-3.5 h-3.5 text-[#42AF90]" />
          <span>{pkg.durationLabel}</span>
          <span className="text-[#E4E6E1]">•</span>
          <span>{pkg.pickupHub}</span>
        </div>

        <Link to={`/packages/${pkg.id}`} className="group/title">
          <h3 className="text-lg font-bold text-[#151A18] leading-snug group-hover/title:text-[#134E4A] transition-colors">
            {pkg.title}
          </h3>
        </Link>
        <p className="text-sm text-[#55615E] mt-1.5 line-clamp-2 flex-1">{pkg.subtitle}</p>

        {/* Price & CTA */}
        <div className="mt-5 pt-4 border-t border-[#E4E6E1] flex items-end justify-between gap-3">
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
            <p className="text-[11px] text-[#55615E]">per person</p>
          </div>

          <Link
            to={`/packages/${pkg.id}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-4 py-2.5 text-sm font-semibold transition-colors shrink-0"
          >
            Explore
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

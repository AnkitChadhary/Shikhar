import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Mountain, Star } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import { DESTINATIONS, STATES } from '../data/destinations.js';
import { formatINR } from '../utils/format.js';

export default function Destinations() {
  const [activeState, setActiveState] = useState('All');

  const filtered =
    activeState === 'All'
      ? DESTINATIONS
      : DESTINATIONS.filter((d) => d.state === activeState);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Himachal & Uttarakhand Destinations"
        description="Explore 12 popular destinations across Himachal Pradesh and Uttarakhand including Manali, Spiti Valley, Shimla, Kasol, Rishikesh, Nainital, Kedarnath, and Auli."
        path="/destinations"
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
            Explore the Himalayas
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-2">
            Popular destinations across <span className="italic">both states</span>
          </h1>
          <p className="text-[#55615E] mt-3 text-base">
            Discover tranquil lakes, snow valleys, sacred temples, and timeless mountain villages
            across Himachal Pradesh and Uttarakhand.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold whitespace-nowrap transition-colors self-start md:self-auto"
        >
          Plan &amp; Book
          <ArrowRight aria-hidden="true" className="w-4 h-4" />
        </Link>
      </div>

      {/* State filter pills */}
      <div className="mt-8 flex items-center gap-2 flex-wrap" role="tablist" aria-label="Filter destinations by state">
        {STATES.map((st) => (
          <button
            key={st}
            type="button"
            role="tab"
            aria-selected={activeState === st}
            onClick={() => setActiveState(st)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              activeState === st
                ? 'bg-[#0B2E33] text-white'
                : 'bg-white border border-[#E4E6E1] text-[#55615E] hover:border-[#42AF90] hover:text-[#151A18]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((dest) => (
          <article
            key={dest.id}
            className="bg-white rounded-3xl border border-[#E4E6E1] overflow-hidden flex flex-col group hover:shadow-lg transition-all"
          >
            <Link
              to={`/destinations/${dest.id}`}
              className="relative aspect-[4/3] overflow-hidden bg-[#EEF3EF] block"
              aria-label={`Explore ${dest.name}`}
            >
              <img
                src={dest.image}
                alt={`${dest.name} in ${dest.state}`}
                width={960}
                height={720}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = dest.fallbackImage;
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3.5 left-3.5 rounded-full bg-white/95 backdrop-blur-sm px-3 py-1 text-xs font-medium text-[#0B2E33]">
                {dest.state}
              </span>
              <span className="absolute bottom-3 right-3.5 inline-flex items-center gap-1 rounded-full bg-[#0B2E33]/85 text-white px-2.5 py-1 text-xs">
                <Star aria-hidden="true" className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {dest.rating}
              </span>
            </Link>

            <div className="p-5 flex flex-col flex-1">
              <Link to={`/destinations/${dest.id}`} className="group/title">
                <h2 className="text-xl font-bold text-[#151A18] group-hover/title:text-[#134E4A] transition-colors">
                  {dest.name}
                </h2>
              </Link>
              <p className="text-sm text-[#55615E] mt-1.5 leading-relaxed">{dest.tagline}</p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#55615E]">
                <span className="inline-flex items-center gap-1">
                  <Calendar aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
                  Best: {dest.bestSeason}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mountain aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
                  {dest.altitude}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
                  {dest.idealDays}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 flex-1 content-start">
                {dest.highlights.slice(0, 3).map((h) => (
                  <span
                    key={h}
                    className="rounded-full bg-[#EEF3EF] px-2.5 py-1 text-[11px] font-medium text-[#134E4A]"
                  >
                    {h}
                  </span>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[#E4E6E1] flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-[#55615E] block">Tours from</span>
                  <span className="text-lg font-bold text-[#0B2E33]">
                    {formatINR(dest.startingPrice)}
                  </span>
                </div>
                <Link
                  to={`/destinations/${dest.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-4 py-2 text-sm font-semibold transition-colors"
                >
                  Explore Guide
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import PackageCard from '../components/PackageCard.jsx';
import Seo from '../components/Seo.jsx';
import { PACKAGE_CATEGORIES, PACKAGES } from '../data/packages.js';
import { formatINR } from '../utils/format.js';

export default function Packages() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || 'All');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [maxPrice, setMaxPrice] = useState(25000);
  const [sortBy, setSortBy] = useState('recommended');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PACKAGES.filter((pkg) => {
      if (stateFilter !== 'All') {
        const matchesState =
          pkg.state === stateFilter ||
          (Array.isArray(pkg.states) && pkg.states.includes(stateFilter));
        if (!matchesState) return false;
      }
      if (categoryFilter !== 'All' && !pkg.category.includes(categoryFilter)) return false;
      if (pkg.price > maxPrice) return false;
      if (
        q &&
        !(
          pkg.title.toLowerCase().includes(q) ||
          pkg.subtitle.toLowerCase().includes(q) ||
          pkg.state.toLowerCase().includes(q) ||
          pkg.locations.some((l) => l.toLowerCase().includes(q))
        )
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'duration') list = [...list].sort((a, b) => a.days - b.days);

    return list;
  }, [stateFilter, categoryFilter, query, maxPrice, sortBy]);

  const resetFilters = () => {
    setStateFilter('All');
    setCategoryFilter('All');
    setQuery('');
    setMaxPrice(25000);
    setSortBy('recommended');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Tour Packages — Himachal & Uttarakhand"
        description="Browse curated Himachal Pradesh and Uttarakhand tour packages by category, state, duration, and INR budget. Easy 20% token reservation."
        path="/packages"
      />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
            Book &amp; Reserve Online
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-2">
            Curated tour <span className="italic">packages</span>
          </h1>
          <p className="text-[#55615E] mt-3 text-base">
            Transparent INR pricing, verified mountain stays, and flexible 20% token reservation on
            every tour.
          </p>
        </div>
        <Link
          to="/book"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0B2E33]/20 bg-white hover:border-[#42AF90] hover:bg-[#EEF3EF] text-[#0B2E33] px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors self-start md:self-auto"
        >
          Plan &amp; Book Custom Trip
          <ArrowRight aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#55615E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search place or tour (e.g. Manali, Kedarnath)..."
              className="w-full rounded-full border border-[#E4E6E1] bg-[#FAF9F5] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            />
          </div>

          {/* State */}
          <div className="md:col-span-3">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label="Filter by state"
              className="w-full rounded-full border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            >
              <option value="All">All States (Himachal &amp; UK)</option>
              <option value="Himachal Pradesh">Himachal Pradesh</option>
              <option value="Uttarakhand">Uttarakhand</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort packages"
              className="w-full rounded-full border border-[#E4E6E1] bg-[#FAF9F5] pl-4 pr-8 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="rating">Highest Rated</option>
              <option value="duration">Shortest First</option>
            </select>
          </div>

          {/* Reset */}
          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55615E] hover:text-[#0B2E33] px-3 py-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Category Pills + Budget */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-3 border-t border-[#E4E6E1]">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {PACKAGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0B2E33] text-white'
                    : 'bg-[#FAF9F5] border border-[#E4E6E1] text-[#55615E] hover:border-[#42AF90]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#42AF90]" />
            <span className="text-xs font-medium text-[#55615E] whitespace-nowrap">
              Max: <strong className="text-[#0B2E33]">{formatINR(maxPrice)}</strong>
            </span>
            <input
              type="range"
              min={6000}
              max={25000}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-28 sm:w-36 accent-[#42AF90]"
            />
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-6 text-sm text-[#55615E]">
        Showing <strong className="text-[#151A18]">{filtered.length}</strong> curated{' '}
        {filtered.length === 1 ? 'package' : 'packages'}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] p-12 text-center">
          <p className="text-lg font-semibold text-[#151A18]">No packages match those filters</p>
          <p className="text-sm text-[#55615E] mt-1">
            Try raising your budget slider or clearing the search term.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}

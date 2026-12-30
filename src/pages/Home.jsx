import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Headphones,
  MapPin,
  Mountain,
  ShieldCheck,
  Star,
  Wallet,
} from 'lucide-react';
import Navbar from '../components/Navbar.jsx';
import PackageCard from '../components/PackageCard.jsx';
import FaqSection from '../components/FaqSection.jsx';
import Seo from '../components/Seo.jsx';
import { PACKAGE_CATEGORIES, PACKAGES } from '../data/packages.js';
import { HOW_IT_WORKS_STEPS, REVIEWS, TRUST_PILLARS } from '../data/reviews.js';
import { SITE_CONFIG } from '../config/site.js';
import { formatINR } from '../utils/format.js';

const ICON_MAP = {
  Compass,
  MapPin,
  ShieldCheck,
  Mountain,
  Wallet,
  BadgeCheck,
  Headphones,
};

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: SITE_CONFIG.fullName,
  url: SITE_CONFIG.siteUrl,
  description:
    'Curated Himachal Pradesh and Uttarakhand tour packages for Indian travelers with transparent INR pricing and easy 20% token reservation.',
  email: SITE_CONFIG.email,
  telephone: SITE_CONFIG.phoneDisplay,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Mall Road, Near Old Manali Bridge',
    addressLocality: 'Manali',
    addressRegion: 'Himachal Pradesh',
    postalCode: '175131',
    addressCountry: 'IN',
  },
  areaServed: [
    { '@type': 'AdministrativeArea', name: 'Himachal Pradesh' },
    { '@type': 'AdministrativeArea', name: 'Uttarakhand' },
  ],
};

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const featuredPackages =
    selectedCategory === 'All'
      ? PACKAGES.filter((p) => p.featured).slice(0, 6)
      : PACKAGES.filter((p) => p.category.includes(selectedCategory)).slice(0, 6);

  return (
    <div id="top" className="min-h-screen bg-[#FAF9F5]">
      <Seo
        description="Explore the mountains and create memories with curated Himachal Pradesh and Uttarakhand tour packages. Clear INR pricing, verified stays, and easy 20% reservation."
        path="/"
        jsonLd={HOME_JSON_LD}
      />

      {/* Framed Editorial Hero — preserves Shikhar reference style, optimized for LCP */}
      <section className="p-2.5 sm:p-4 lg:p-5 bg-[#FAF9F5]" aria-label="Hero">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[78vh] sm:min-h-[84vh] flex flex-col justify-center bg-[#0B2E33] shadow-lg">
          {/* Critical LCP Hero Image: eager, high priority, responsive WebP */}
          <img
            src="/images/hero-himalaya.webp"
            srcSet="/images/hero-himalaya-sm.webp 768w, /images/hero-himalaya.webp 1344w"
            sizes="(max-width: 768px) 100vw, 1344px"
            width={1344}
            height={756}
            alt="Aerial view of an emerald Himalayan glacial river winding through pine forests"
            decoding="sync"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E33]/78 via-[#0B2E33]/40 to-[#0B2E33]/82" />

          {/* Overlaid Navbar inside rounded hero */}
          <Navbar overlaid />

          {/* Centered Editorial Content (no entrance opacity-0 delay so LCP paints immediately) */}
          <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-6 pt-24 pb-16 text-center">
            <h1 className="font-editorial text-white text-[clamp(2.35rem,6vw,4.9rem)] leading-[1.07] tracking-[-0.02em] drop-shadow-sm">
              <span className="block font-semibold">Explore the Mountains,</span>
              <span className="block italic font-normal mt-1">Create Memories</span>
            </h1>

            <p className="mt-5 text-white/92 text-base sm:text-lg font-normal max-w-xl mx-auto leading-relaxed">
              Curated Himachal Pradesh &amp; Uttarakhand tour packages built around calm pacing,
              verified stays, and transparent INR pricing.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/packages"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3.5 text-sm sm:text-[15px] font-semibold shadow-lg shadow-[#0B2E33]/30 transition-colors"
              >
                Explore Packages
                <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Link>
              <Link
                to="/book"
                className="inline-flex items-center justify-center rounded-full bg-white/14 hover:bg-white/24 text-white border border-white/55 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-[15px] font-medium transition-colors"
              >
                Plan &amp; Book
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-18 sm:py-22" aria-labelledby="how-it-works-heading">
        <div className="text-center max-w-xl mx-auto">
          <h2
            id="how-it-works-heading"
            className="text-3xl sm:text-[42px] font-bold text-[#151A18] tracking-tight"
          >
            How it works
          </h2>
          <p className="mt-2.5 text-[#55615E] text-base sm:text-lg">
            Mountain travel planning, made beautifully simple.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#E4E6E1]">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Compass;
            return (
              <div
                key={item.step}
                className={`py-8 px-5 sm:px-6 flex flex-col ${
                  idx !== 0 ? 'lg:border-l lg:border-[#E4E6E1]' : ''
                } ${idx % 2 === 1 ? 'md:border-l md:border-[#E4E6E1]' : ''} border-b md:border-b-0 border-[#E4E6E1]`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold tracking-widest text-[#134E4A]">
                    {item.step}
                  </span>
                  <Icon aria-hidden="true" className="w-6 h-6 text-[#151A18]" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-[#151A18]">{item.title}</h3>
                <p className="mt-2.5 text-sm text-[#55615E] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explore by State: Himachal & Uttarakhand */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20" aria-labelledby="states-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#134E4A]">
              Two Iconic States
            </p>
            <h2 id="states-heading" className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
              Where are you headed?
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#134E4A] hover:underline"
          >
            View all 12 destinations
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/packages?state=Himachal+Pradesh"
            className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#0B2E33] shadow-sm"
          >
            <img
              src="/images/spiti.webp"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              alt="Buddhist monastery overlooking turquoise river in Spiti Valley, Himachal Pradesh"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E33]/88 via-[#0B2E33]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="inline-block rounded-full bg-white/18 backdrop-blur-sm px-3 py-1 text-xs font-medium mb-3">
                Manali · Spiti · Shimla · Kasol · Dharamshala
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold">
                Himachal Pradesh
              </h3>
              <p className="text-sm text-white/90 mt-1.5 flex items-center gap-2">
                Starting from {formatINR(6999)}
                <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>

          <Link
            to="/packages?state=Uttarakhand"
            className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#0B2E33] shadow-sm"
          >
            <img
              src="/images/rishikesh.webp"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              alt="Emerald Ganga river curving through Rishikesh foothills in Uttarakhand"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E33]/88 via-[#0B2E33]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="inline-block rounded-full bg-white/18 backdrop-blur-sm px-3 py-1 text-xs font-medium mb-3">
                Rishikesh · Kedarnath · Nainital · Auli · Mussoorie
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold">Uttarakhand</h3>
              <p className="text-sm text-white/90 mt-1.5 flex items-center gap-2">
                Starting from {formatINR(5499)}
                <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Signature Packages with Quick Category Pills */}
      <section className="bg-[#EEF3EF]/70 py-20 border-y border-[#E4E6E1]" aria-labelledby="packages-heading">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#134E4A]">
                Curated Tour Packages
              </p>
              <h2 id="packages-heading" className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
                Handpicked for Indian travelers
              </h2>
            </div>

            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#134E4A] hover:underline"
            >
              See all packages
              <ArrowRight aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8"
            role="tablist"
            aria-label="Filter featured packages by category"
          >
            {PACKAGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0B2E33] text-white'
                    : 'bg-white border border-[#E4E6E1] text-[#55615E] hover:text-[#151A18] hover:border-[#42AF90]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Travel With Us */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20" aria-labelledby="trust-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#134E4A]">
              Why Shikhar
            </p>
            <h2 id="trust-heading" className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
              Built around calm, reliable travel
            </h2>
          </div>
          <Link to="/about" className="text-sm font-semibold text-[#134E4A] hover:underline">
            About us →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_PILLARS.map((item) => {
            const Icon = ICON_MAP[item.icon] || BadgeCheck;
            return (
              <div key={item.title} className="bg-white rounded-3xl border border-[#E4E6E1] p-6">
                <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center mb-4">
                  <Icon aria-hidden="true" className="w-5 h-5 text-[#134E4A]" strokeWidth={1.8} />
                </div>
                <h3 className="text-base font-bold text-[#151A18]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#55615E] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Traveler Stories / Reviews */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-6" aria-labelledby="reviews-heading">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#134E4A]">
            Traveler Reviews
          </p>
          <h2 id="reviews-heading" className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
            Stories from the mountains
          </h2>
          <p className="text-xs text-[#55615E] mt-2">
            Sample showcase testimonials — replace with verified guest reviews before live launch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {REVIEWS.map((rev) => (
            <figure
              key={rev.id}
              className="bg-white rounded-3xl border border-[#E4E6E1] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} aria-hidden="true" className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <blockquote className="text-sm text-[#151A18] leading-relaxed">
                  “{rev.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-5 pt-4 border-t border-[#E4E6E1]">
                <p className="text-sm font-bold text-[#0B2E33]">{rev.name}</p>
                <p className="text-xs text-[#55615E]">
                  {rev.city} · {rev.trip}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <FaqSection />

      {/* Gentle CTA Banner */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#0B2E33] px-6 py-14 sm:px-14 sm:py-16 text-center">
          <img
            src="/images/auli.webp"
            width={960}
            height={720}
            decoding="async"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-editorial text-3xl sm:text-5xl text-white leading-tight">
              Not sure which valley <span className="italic">calls you?</span>
            </h2>
            <p className="mt-3 text-white/90 text-sm sm:text-base">
              Answer 3 quick questions and our planner will match you with the best Himachal or
              Uttarakhand itinerary for your dates and budget.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3.5 text-sm font-semibold transition-colors"
              >
                Plan &amp; Book
                <ArrowRight aria-hidden="true" className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-white/45 bg-white/10 hover:bg-white/20 text-white px-6 py-3.5 text-sm font-medium transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

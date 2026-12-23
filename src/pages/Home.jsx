import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
import { PACKAGE_CATEGORIES, PACKAGES } from '../data/packages.js';
import { HOW_IT_WORKS_STEPS, REVIEWS, TRUST_PILLARS } from '../data/reviews.js';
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

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const featuredPackages =
    selectedCategory === 'All'
      ? PACKAGES.filter((p) => p.featured).slice(0, 6)
      : PACKAGES.filter((p) => p.category.includes(selectedCategory)).slice(0, 6);

  return (
    <div id="top" className="min-h-screen bg-[#FAF9F5]">
      {/* Framed Editorial Hero — inspired directly by Voyenti reference */}
      <section className="p-2.5 sm:p-4 lg:p-5 bg-[#FAF9F5]">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[82vh] sm:min-h-[85vh] flex flex-col justify-center bg-[#0B2E33] shadow-lg">
          {/* Background Drone Photo */}
          <img
            src="/images/hero-himalaya.jpg"
            alt="Aerial view of an emerald Himalayan river winding through pine forests"
            className="absolute inset-0 w-full h-full object-cover scale-[1.01]"
          />
          {/* Balanced deep pine-teal gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E33]/75 via-[#0B2E33]/35 to-[#0B2E33]/80" />

          {/* Overlaid Navbar inside rounded hero */}
          <Navbar overlaid />

          {/* Centered Editorial Content */}
          <div className="relative z-10 max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="font-editorial text-white text-[clamp(2.5rem,6.5vw,5.2rem)] leading-[1.06] tracking-[-0.02em] drop-shadow-sm"
            >
              <span className="block font-semibold">Effortless Himalayan trips,</span>
              <span className="block italic font-normal mt-1">beautifully curated</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              className="mt-5 text-white/90 text-base sm:text-lg font-normal max-w-xl mx-auto"
            >
              Handcrafted Himachal &amp; Uttarakhand tour packages designed around the way you love
              to explore.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <Link
                to="/plan"
                className="inline-flex items-center justify-center rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3.5 text-sm sm:text-[15px] font-semibold shadow-lg shadow-[#0B2E33]/30 transition-all hover:scale-[1.02]"
              >
                Create a Trip
              </Link>
              <Link
                to="/packages"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white/12 hover:bg-white/22 text-white border border-white/45 backdrop-blur-sm px-6 py-3.5 text-sm sm:text-[15px] font-medium transition-colors"
              >
                Explore Packages
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works — mirrors reference cleanly */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-24">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-3xl sm:text-[42px] font-bold text-[#151A18] tracking-tight">
            How it works
          </h2>
          <p className="mt-2.5 text-[#55615E] text-base sm:text-lg">
            Mountain travel planning, made beautifully simple.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-[#E4E6E1]">
          {HOW_IT_WORKS_STEPS.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Compass;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0.25, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`py-8 px-5 sm:px-6 flex flex-col ${
                  idx !== 0 ? 'lg:border-l lg:border-[#E4E6E1]' : ''
                } ${idx % 2 === 1 ? 'md:border-l md:border-[#E4E6E1]' : ''} border-b md:border-b-0 border-[#E4E6E1]`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold tracking-widest text-[#42AF90]">
                    {item.step}
                  </span>
                  <Icon className="w-6 h-6 text-[#151A18]" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-[#151A18]">{item.title}</h3>
                <p className="mt-2.5 text-sm text-[#55615E] leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Explore by State: Himachal & Uttarakhand */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
              Two Iconic States
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
              Where are you headed?
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#134E4A] hover:underline"
          >
            View all 12 destinations
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/packages?state=Himachal+Pradesh"
            className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#0B2E33] shadow-sm"
          >
            <img
              src="/images/spiti.jpg"
              alt="Spiti Valley in Himachal Pradesh"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E33]/85 via-[#0B2E33]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="inline-block rounded-full bg-white/18 backdrop-blur-sm px-3 py-1 text-xs font-medium mb-3">
                Manali · Spiti · Shimla · Kasol · Dharamshala
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold">
                Himachal Pradesh
              </h3>
              <p className="text-sm text-white/85 mt-1.5 flex items-center gap-2">
                Starting from {formatINR(6999)}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>

          <Link
            to="/packages?state=Uttarakhand"
            className="group relative rounded-3xl overflow-hidden aspect-[16/10] bg-[#0B2E33] shadow-sm"
          >
            <img
              src="/images/rishikesh.jpg"
              alt="Emerald Ganga river in Rishikesh, Uttarakhand"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2E33]/85 via-[#0B2E33]/25 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <span className="inline-block rounded-full bg-white/18 backdrop-blur-sm px-3 py-1 text-xs font-medium mb-3">
                Rishikesh · Kedarnath · Nainital · Auli · Mussoorie
              </span>
              <h3 className="font-editorial text-3xl sm:text-4xl font-semibold">Uttarakhand</h3>
              <p className="text-sm text-white/85 mt-1.5 flex items-center gap-2">
                Starting from {formatINR(5499)}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Signature Packages with Quick Category Pills */}
      <section className="bg-[#EEF3EF]/70 py-20 border-y border-[#E4E6E1]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
                Curated Tour Packages
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
                Handpicked for Indian travelers
              </h2>
            </div>

            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#134E4A] hover:underline"
            >
              See all packages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Scrollable filter pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
            {PACKAGE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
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
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_PILLARS.map((item) => {
            const Icon = ICON_MAP[item.icon] || BadgeCheck;
            return (
              <div
                key={item.title}
                className="bg-white rounded-3xl border border-[#E4E6E1] p-6"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#134E4A]" strokeWidth={1.8} />
                </div>
                <h3 className="text-base font-bold text-[#151A18]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#55615E] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Traveler Stories / Reviews */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
            Guest Reviews
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
            Loved by travelers across India
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {REVIEWS.map((rev) => (
            <div
              key={rev.id}
              className="bg-white rounded-3xl border border-[#E4E6E1] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-0.5 mb-3">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-[#151A18] leading-relaxed">“{rev.quote}”</p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#E4E6E1]">
                <p className="text-sm font-bold text-[#0B2E33]">{rev.name}</p>
                <p className="text-xs text-[#55615E]">
                  {rev.city} · {rev.trip}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gentle CTA Banner */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#0B2E33] px-6 py-14 sm:px-14 sm:py-16 text-center">
          <img
            src="/images/auli.jpg"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-editorial text-3xl sm:text-5xl text-white leading-tight">
              Not sure which valley <span className="italic">calls you?</span>
            </h2>
            <p className="mt-3 text-white/85 text-sm sm:text-base">
              Answer 3 quick questions and our planner will match you with the best Himachal or
              Uttarakhand itinerary for your dates and budget.
            </p>
            <Link
              to="/plan"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3.5 text-sm font-semibold transition-colors"
            >
              Start My Trip Plan
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

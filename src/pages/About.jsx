import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Headphones, MapPin, Mountain, Wallet } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import FaqSection from '../components/FaqSection.jsx';
import { TRUST_PILLARS } from '../data/reviews.js';
import { SITE_CONFIG } from '../config/site.js';

const ICON_MAP = { Mountain, Wallet, BadgeCheck, Headphones };

export default function About() {
  return (
    <div>
      <Seo
        title="About Us"
        description="Learn about Shikhar Himalayan Tours — based in Manali and Shimla, curating safe and well-paced Himachal Pradesh and Uttarakhand tours for Indian travelers."
        path="/about"
      />

      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
              About Shikhar
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] leading-tight">
              Rooted in the hills of <span className="italic">Himachal</span>
            </h1>
            <p className="text-[#55615E] text-base leading-relaxed">
              Shikhar Himalayan Tours is built to make exploring Himachal Pradesh and Uttarakhand
              simple, transparent, and unhurried for Indian travelers—whether you’re planning a
              family holiday, honeymoon, sacred pilgrimage, or mountain road trip.
            </p>
            <p className="text-[#55615E] text-base leading-relaxed">
              Operating from desks in Manali and Shimla, we focus on personally checked stays,
              experienced mountain drivers, honest INR pricing with clear GST breakdowns, and
              flexible 20% token reservations.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                Explore Packages
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#0B2E33]/20 bg-white hover:bg-[#EEF3EF] text-[#0B2E33] px-6 py-3 text-sm font-semibold transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#EEF3EF] shadow-md">
              <img
                src="/images/shimla.webp"
                alt="Timber cottages nestled in misty pine hills of Himachal Pradesh"
                width={1024}
                height={768}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-[#55615E]">
              <MapPin className="w-4 h-4 text-[#42AF90] shrink-0" />
              <span>{SITE_CONFIG.address}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Travel Experience / Trust Pillars */}
      <section className="bg-[#EEF3EF]/70 border-y border-[#E4E6E1] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
              The Travel Experience
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#151A18] mt-1">
              Thoughtful journeys, zero clutter
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_PILLARS.map((item) => {
              const Icon = ICON_MAP[item.icon] || BadgeCheck;
              return (
                <div key={item.title} className="bg-white rounded-3xl border border-[#E4E6E1] p-6">
                  <div className="w-11 h-11 rounded-2xl bg-[#EEF3EF] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-[#134E4A]" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-base font-bold text-[#151A18]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#55615E] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <FaqSection />
    </div>
  );
}

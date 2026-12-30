import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import { subscribeNewsletter } from '../lib/api.js';
import { useApp } from '../context/AppContext.jsx';
import { SITE_CONFIG, buildWhatsAppUrl } from '../config/site.js';

export default function Footer() {
  const { showToast } = useApp();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await subscribeNewsletter(email, 'footer');
      setEmail('');
      showToast(
        res?.alreadySubscribed
          ? 'You are already subscribed to mountain updates!'
          : 'Subscribed! Welcome to Shikhar updates.'
      );
    } catch {
      showToast('Could not subscribe right now. Please try again.', 'info');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="no-print bg-[#0B2E33] text-white mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex flex-col leading-none">
              <span className="inline-flex items-center gap-1.5 font-extrabold tracking-[0.08em] text-2xl text-white">
                <MapPin aria-hidden="true" className="w-5 h-5 text-[#5FD3B1]" strokeWidth={2.5} />
                SHIKHAR
              </span>
              <span className="text-[10px] tracking-[0.22em] uppercase text-white/75 mt-1">
                {SITE_CONFIG.tagline}
              </span>
            </Link>
            <p className="text-sm text-white/80 leading-relaxed max-w-xs">
              Himachal-based tour specialists crafting calm, safe, and memorable journeys across
              Himachal Pradesh &amp; Uttarakhand for Indian travelers.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-white/90">
              <span aria-hidden="true">🇮🇳</span>
              <span>All prices in INR (₹) · GST compliant</span>
            </div>
          </div>

          {/* Himachal */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide uppercase text-[#5FD3B1] mb-4">
              Himachal Pradesh
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/destinations/manali" className="hover:text-white transition-colors">Manali &amp; Solang Valley</Link></li>
              <li><Link to="/destinations/spiti" className="hover:text-white transition-colors">Spiti Valley Circuit</Link></li>
              <li><Link to="/destinations/shimla" className="hover:text-white transition-colors">Shimla &amp; Mashobra</Link></li>
              <li><Link to="/destinations/kasol" className="hover:text-white transition-colors">Kasol &amp; Parvati Valley</Link></li>
            </ul>
          </div>

          {/* Uttarakhand */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide uppercase text-[#5FD3B1] mb-4">
              Uttarakhand
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/destinations/kedarnath" className="hover:text-white transition-colors">Kedarnath Comfort Yatra</Link></li>
              <li><Link to="/destinations/rishikesh" className="hover:text-white transition-colors">Rishikesh River Retreat</Link></li>
              <li><Link to="/destinations/nainital" className="hover:text-white transition-colors">Nainital &amp; Bhimtal</Link></li>
              <li><Link to="/destinations/auli" className="hover:text-white transition-colors">Auli &amp; Chopta Trek</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold tracking-wide uppercase text-[#5FD3B1] mb-4">
              Reach Our Team
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin aria-hidden="true" className="w-4 h-4 text-[#5FD3B1] shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone aria-hidden="true" className="w-4 h-4 text-[#5FD3B1] shrink-0" />
                <span>{SITE_CONFIG.phoneDisplay}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail aria-hidden="true" className="w-4 h-4 text-[#5FD3B1] shrink-0" />
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-white">
                  {SITE_CONFIG.email}
                </a>
              </li>
            </ul>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-[#42AF90] px-4 py-2 text-xs font-semibold transition-colors"
            >
              <MessageCircle aria-hidden="true" className="w-4 h-4" />
              WhatsApp Enquiry
            </a>
          </div>
        </div>

        {/* Compact Newsletter Row */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white">Seasonal Himalayan guides &amp; offers</p>
            <p className="text-xs text-white/75">
              No spam — just early snowfall alerts, best travel windows, and subscriber discounts.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
            <label htmlFor="footer-newsletter-email" className="sr-only">
              Email address for newsletter
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 md:w-64 rounded-full bg-white/10 border border-white/25 px-4 py-2.5 text-sm text-white placeholder:text-white/65 focus:outline-none focus:ring-2 focus:ring-[#5FD3B1]"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              {subscribing ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.fullName}.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/book" className="hover:text-white">Plan &amp; Book</Link>
            <Link to="/about" className="hover:text-white">About Us</Link>
            <Link to="/contact" className="hover:text-white">Contact</Link>
            <Link to="/journeys" className="hover:text-white">Your Journeys</Link>
            <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/cancellation-policy" className="hover:text-white">Cancellation Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

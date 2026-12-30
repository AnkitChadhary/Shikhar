import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LogIn, Menu, Search, User, X, MapPin, LogOut, Heart, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Tour Packages' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar({ overlaid = false }) {
  const { user, logout, openAuthModal, setSearchOpen, wishlist, bookings } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLightMode = !overlaid || scrolled;
  const activeBookingsCount = bookings.filter((b) => b.status !== 'Cancelled').length;

  return (
    <>
    <header
      className={`no-print z-40 transition-all duration-300 ${
        overlaid
          ? scrolled
            ? 'fixed top-0 inset-x-0 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E4E6E1] shadow-sm'
            : 'absolute top-0 inset-x-0'
          : 'sticky top-0 bg-[#FAF9F5]/95 backdrop-blur-md border-b border-[#E4E6E1]'
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 transition-all duration-300 ${
          overlaid && !scrolled ? 'h-20 max-w-full' : 'h-16 sm:h-[72px] max-w-7xl'
        }`}
      >
        {/* Brand Wordmark */}
        <Link to="/" className="flex flex-col leading-none group shrink-0" aria-label="Shikhar Home">
          <span
            className={`inline-flex items-center gap-1.5 font-extrabold tracking-[0.08em] text-xl sm:text-[22px] transition-colors ${
              isLightMode ? 'text-[#0B2E33]' : 'text-white'
            }`}
          >
            <MapPin
              aria-hidden="true"
              className={`w-4 h-4 sm:w-[19px] sm:h-[19px] transition-transform group-hover:-translate-y-0.5 ${
                isLightMode ? 'text-[#42AF90]' : 'text-[#5FD3B1]'
              }`}
              strokeWidth={2.5}
            />
            SHIKHAR
          </span>
          <span
            className={`text-[9px] font-medium tracking-[0.22em] uppercase mt-1 ${
              isLightMode ? 'text-[#55615E]' : 'text-white/85'
            }`}
          >
            Your Himalayas, Curated
          </span>
        </Link>

        {/* Center nav links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors relative py-1 whitespace-nowrap ${
                  isLightMode
                    ? isActive
                      ? 'text-[#0B2E33] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#42AF90] after:rounded-full'
                      : 'text-[#55615E] hover:text-[#0B2E33]'
                    : isActive
                      ? 'text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:bg-[#5FD3B1] after:rounded-full'
                      : 'text-white/85 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search destinations and packages"
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isLightMode
                ? 'text-[#151A18] hover:bg-[#EEF3EF]'
                : 'text-white/95 hover:bg-white/15'
            }`}
          >
            <Search aria-hidden="true" className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>

          <Link
            to="/book"
            className="inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold bg-[#42AF90] hover:bg-[#349579] text-white transition-colors shadow-sm whitespace-nowrap"
          >
            Plan &amp; Book
          </Link>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-expanded={userMenuOpen}
                aria-label="Open account menu"
                className={`flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 text-sm font-medium border transition-colors cursor-pointer ${
                  isLightMode
                    ? 'border-[#E4E6E1] bg-white text-[#151A18] hover:bg-[#EEF3EF]'
                    : 'border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#42AF90] text-white flex items-center justify-center text-xs font-semibold">
                  {user.name[0]?.toUpperCase()}
                </span>
                <span className="max-w-[96px] truncate">{user.name}</span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[#E4E6E1] shadow-xl p-1.5 text-[#151A18]">
                  <Link
                    to="/journeys"
                    className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-[#EEF3EF]"
                  >
                    <Briefcase aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    Your Journeys ({activeBookingsCount})
                  </Link>
                  <Link
                    to="/journeys?tab=wishlist"
                    className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-[#EEF3EF]"
                  >
                    <Heart aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    Saved Trips ({wishlist.length})
                  </Link>
                  <Link
                    to="/journeys?tab=profile"
                    className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-[#EEF3EF]"
                  >
                    <User aria-hidden="true" className="w-4 h-4 text-[#42AF90]" />
                    Profile &amp; Linking
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-rose-50 text-rose-700 cursor-pointer"
                  >
                    <LogOut aria-hidden="true" className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                isLightMode
                  ? 'border-[#151A18]/25 text-[#151A18] hover:bg-[#EEF3EF]'
                  : 'border-white/60 text-white hover:bg-white/15 backdrop-blur-sm'
              }`}
            >
              <LogIn aria-hidden="true" className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile / Tablet icons */}
        <div className="flex lg:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search destinations and packages"
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isLightMode ? 'text-[#151A18]' : 'text-white'
            }`}
          >
            <Search aria-hidden="true" className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isLightMode ? 'text-[#151A18]' : 'text-white'
            }`}
          >
            <Menu aria-hidden="true" className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>

      {/* Mobile slide-over drawer (rendered outside <header> so backdrop-blur never clips fixed positioning) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-[#0B2E33]/50 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative z-10 w-[84%] max-w-xs bg-[#FAF9F5] h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E4E6E1]">
                <span className="inline-flex items-center gap-1.5 font-extrabold tracking-[0.08em] text-lg text-[#0B2E33]">
                  <MapPin aria-hidden="true" className="w-4 h-4 text-[#42AF90]" strokeWidth={2.5} />
                  SHIKHAR
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-full hover:bg-[#EEF3EF] cursor-pointer"
                >
                  <X aria-hidden="true" className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-5 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium ${
                        isActive
                          ? 'bg-[#EEF3EF] text-[#0B2E33] font-semibold'
                          : 'text-[#55615E] hover:bg-[#EEF3EF]/60'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <NavLink
                  to="/journeys"
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium ${
                      isActive
                        ? 'bg-[#EEF3EF] text-[#0B2E33] font-semibold'
                        : 'text-[#55615E] hover:bg-[#EEF3EF]/60'
                    }`
                  }
                >
                  Your Journeys
                  {activeBookingsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#42AF90] text-white text-xs font-semibold">
                      {activeBookingsCount}
                    </span>
                  )}
                </NavLink>
              </div>

              <Link
                to="/book"
                className="mt-5 w-full inline-flex items-center justify-center py-3 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white text-sm font-semibold"
              >
                Plan &amp; Book
              </Link>
            </div>

            <div className="pt-5 mt-6 border-t border-[#E4E6E1] space-y-2.5">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-2 py-1 text-sm text-[#151A18]">
                    <span className="w-8 h-8 rounded-full bg-[#42AF90] text-white flex items-center justify-center font-semibold shrink-0">
                      {user.name[0]?.toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{user.name}</p>
                      <p className="text-xs text-[#55615E] truncate">{user.email || user.phone}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="w-full py-2.5 rounded-full border border-[#E4E6E1] text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuthModal();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-[#151A18]/20 text-sm font-semibold text-[#151A18] cursor-pointer"
                >
                  <User aria-hidden="true" className="w-4 h-4" />
                  Sign In / Join with OTP
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

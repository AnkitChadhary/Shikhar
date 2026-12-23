import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LogIn, Menu, Search, User, X, MapPin, LogOut, Heart, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_LINKS = [
  { to: '/plan', label: 'Create a Trip' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Packages' },
  { to: '/journeys', label: 'Your Journeys' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar({ overlaid = false }) {
  const { user, logout, setAuthModal, setSearchOpen, wishlist, bookings } = useApp();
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
        className={`mx-auto flex items-center justify-between px-5 sm:px-8 transition-all duration-300 ${
          overlaid && !scrolled ? 'h-20 max-w-full' : 'h-16 sm:h-[72px] max-w-7xl'
        }`}
      >
        {/* Brand Wordmark inspired by Voyenti reference */}
        <Link to="/" className="flex flex-col leading-none group shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 font-extrabold tracking-[0.08em] text-xl sm:text-[22px] transition-colors ${
              isLightMode ? 'text-[#0B2E33]' : 'text-white'
            }`}
          >
            <MapPin
              className={`w-4 h-4 sm:w-[19px] sm:h-[19px] transition-transform group-hover:-translate-y-0.5 ${
                isLightMode ? 'text-[#42AF90]' : 'text-[#5FD3B1]'
              }`}
              strokeWidth={2.5}
            />
            SHIKHAR
          </span>
          <span
            className={`text-[9px] font-medium tracking-[0.22em] uppercase mt-1 ${
              isLightMode ? 'text-[#55615E]' : 'text-white/80'
            }`}
          >
            Your Himalayas, Curated
          </span>
        </Link>

        {/* Center nav links */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors relative py-1 ${
                  isLightMode
                    ? isActive
                      ? 'text-[#0B2E33]'
                      : 'text-[#55615E] hover:text-[#0B2E33]'
                    : isActive
                      ? 'text-white'
                      : 'text-white/85 hover:text-white'
                }`
              }
            >
              {link.label}
              {link.to === '/journeys' && activeBookingsCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#42AF90] text-white text-[10px] font-semibold">
                  {activeBookingsCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search destinations and packages"
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isLightMode
                ? 'text-[#151A18] hover:bg-[#EEF3EF]'
                : 'text-white/90 hover:bg-white/15'
            }`}
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className={`flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 text-sm font-medium border transition-colors cursor-pointer ${
                  isLightMode
                    ? 'border-[#E4E6E1] bg-white text-[#151A18] hover:bg-[#EEF3EF]'
                    : 'border-white/40 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-[#42AF90] text-white flex items-center justify-center text-xs font-semibold">
                  {user.name[0]?.toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white border border-[#E4E6E1] shadow-xl p-1.5 text-[#151A18]">
                  <Link
                    to="/journeys"
                    className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-[#EEF3EF]"
                  >
                    <Briefcase className="w-4 h-4 text-[#42AF90]" />
                    My Bookings ({activeBookingsCount})
                  </Link>
                  <Link
                    to="/journeys?tab=wishlist"
                    className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-[#EEF3EF]"
                  >
                    <Heart className="w-4 h-4 text-[#42AF90]" />
                    Saved Trips ({wishlist.length})
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-xl hover:bg-rose-50 text-rose-700 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: 'login' })}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border transition-colors cursor-pointer ${
                  isLightMode
                    ? 'border-[#151A18]/25 text-[#151A18] hover:bg-[#EEF3EF]'
                    : 'border-white/60 text-white hover:bg-white/15 backdrop-blur-sm'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: 'signup' })}
                className="inline-flex items-center rounded-full px-5 py-2 text-sm font-semibold bg-[#42AF90] hover:bg-[#349579] text-white transition-colors shadow-sm cursor-pointer"
              >
                Sign up
              </button>
            </>
          )}
        </div>

        {/* Mobile / Tablet icons */}
        <div className="flex lg:hidden items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isLightMode ? 'text-[#151A18]' : 'text-white'
            }`}
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isLightMode ? 'text-[#151A18]' : 'text-white'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile slide-over drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-[#0B2E33]/50 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div className="relative z-10 w-[84%] max-w-xs bg-[#FAF9F5] h-full p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#E4E6E1]">
                <span className="inline-flex items-center gap-1.5 font-extrabold tracking-[0.08em] text-lg text-[#0B2E33]">
                  <MapPin className="w-4 h-4 text-[#42AF90]" strokeWidth={2.5} />
                  SHIKHAR
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-full hover:bg-[#EEF3EF] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-1.5">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium ${
                        isActive
                          ? 'bg-[#EEF3EF] text-[#0B2E33]'
                          : 'text-[#55615E] hover:bg-[#EEF3EF]/60'
                      }`
                    }
                  >
                    {link.label}
                    {link.to === '/journeys' && activeBookingsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#42AF90] text-white text-xs">
                        {activeBookingsCount}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#E4E6E1] space-y-2.5">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-2 py-1 text-sm text-[#151A18]">
                    <span className="w-8 h-8 rounded-full bg-[#42AF90] text-white flex items-center justify-center font-semibold">
                      {user.name[0]?.toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{user.name}</p>
                      <p className="text-xs text-[#55615E] truncate">{user.email}</p>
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
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setAuthModal({ open: true, mode: 'login' });
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-[#151A18]/20 text-sm font-medium text-[#151A18] cursor-pointer"
                  >
                    <User className="w-4 h-4" />
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setAuthModal({ open: true, mode: 'signup' });
                    }}
                    className="w-full py-3 rounded-full bg-[#42AF90] text-white text-sm font-semibold cursor-pointer"
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

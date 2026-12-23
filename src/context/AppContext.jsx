import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import {
  addWishlistItem,
  createBookingRecord,
  fetchUserBookings,
  fetchUserWishlist,
  removeWishlistItem,
  updateBookingByRef,
  upsertUserProfile,
} from '../lib/api.js';
import { PACKAGES } from '../data/packages.js';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  wishlist: 'shikhar_wishlist_v1',
  bookings: 'shikhar_bookings_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function attachPackageImage(booking) {
  if (booking.image) return booking;
  const match = PACKAGES.find((p) => p.id === booking.packageId);
  return { ...booking, image: match?.image || '/images/hero-himalaya.jpg' };
}

function normalizeUser(authUser) {
  if (!authUser) return null;
  const metaName = authUser.user_metadata?.full_name;
  const fallback = authUser.email ? authUser.email.split('@')[0] : 'Traveler';
  return {
    id: authUser.id,
    name: metaName || fallback,
    email: authUser.email || '',
  };
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.wishlist, []));
  const [bookings, setBookings] = useState(() => readStorage(STORAGE_KEYS.bookings, []));
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Persist guest cache locally so receipts stay visible immediately
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    window.setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3400);
  };

  // Hydrate user data from Supabase when signed in
  const syncUserData = async (normalized) => {
    if (!isSupabaseConfigured || !normalized?.id) return;
    try {
      await upsertUserProfile({
        id: normalized.id,
        fullName: normalized.name,
        email: normalized.email,
      });
    } catch {
      // Non-fatal if profile upsert is retried later
    }

    try {
      const [remoteBookings, remoteWishlist] = await Promise.all([
        fetchUserBookings(normalized.id),
        fetchUserWishlist(normalized.id),
      ]);
      setBookings((prev) => {
        const byRef = new Map();
        remoteBookings.forEach((b) => byRef.set(b.id, attachPackageImage(b)));
        // Preserve any local guest bookings created during this browser session
        prev.forEach((b) => {
          if (!byRef.has(b.id)) byRef.set(b.id, attachPackageImage(b));
        });
        return Array.from(byRef.values());
      });
      if (remoteWishlist.length > 0) {
        setWishlist((prev) => Array.from(new Set([...remoteWishlist, ...prev])));
      }
    } catch {
      // Keep local view intact if transient fetch fails
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const nextUser = normalizeUser(data?.session?.user);
      setUser(nextUser);
      setAuthLoading(false);
      if (nextUser) syncUserData(nextUser);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = normalizeUser(session?.user);
      setUser(nextUser);
      if (nextUser) syncUserData(nextUser);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const toggleWishlist = async (pkgId) => {
    const exists = wishlist.includes(pkgId);
    const next = exists ? wishlist.filter((id) => id !== pkgId) : [...wishlist, pkgId];
    setWishlist(next);

    if (isSupabaseConfigured && user?.id) {
      try {
        if (exists) await removeWishlistItem(user.id, pkgId);
        else await addWishlistItem(user.id, pkgId);
      } catch {
        // Revert on failure
        setWishlist(wishlist);
        showToast('Could not update saved trips. Please try again.', 'info');
        return;
      }
    }

    showToast(exists ? 'Removed from saved trips' : 'Saved to your wishlist');
  };

  const addBooking = async (booking) => {
    if (isSupabaseConfigured) {
      await createBookingRecord(booking, user?.id || null);
    }
    setBookings((prev) => [attachPackageImage(booking), ...prev]);
    showToast(`Booking ${booking.id} saved & confirmed!`);
  };

  const payBalance = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    if (isSupabaseConfigured && user?.id) {
      try {
        await updateBookingByRef(bookingId, {
          paid_amount: target.totalAmount,
          balance_due: 0,
          status: 'Confirmed',
        });
      } catch {
        showToast('Could not update booking right now.', 'info');
        return;
      }
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, paidAmount: b.totalAmount, balanceDue: 0, status: 'Confirmed' }
          : b
      )
    );
    showToast('Remaining balance settled — trip confirmed!');
  };

  const cancelBooking = async (bookingId) => {
    if (isSupabaseConfigured && user?.id) {
      try {
        await updateBookingByRef(bookingId, { status: 'Cancelled' });
      } catch {
        showToast('Could not cancel booking right now.', 'info');
        return;
      }
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
    showToast('Reservation cancelled', 'info');
  };

  const login = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    const nextUser = normalizeUser(data.user);
    setUser(nextUser);
    setAuthModal({ open: false, mode: 'login' });
    showToast(`Welcome back, ${nextUser.name}!`);
    return { needsConfirmation: false };
  };

  const signup = async ({ name, email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const cleanName = name.trim();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: cleanName,
        },
      },
    });
    if (error) throw error;

    if (data.session && data.user) {
      const nextUser = normalizeUser(data.user);
      setUser(nextUser);
      await upsertUserProfile({
        id: data.user.id,
        fullName: cleanName,
        email: email.trim(),
      }).catch(() => {});
      setAuthModal({ open: false, mode: 'login' });
      showToast(`Welcome, ${cleanName}!`);
      return { needsConfirmation: false };
    }

    showToast('Check your email to confirm your account.', 'info');
    return { needsConfirmation: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    showToast('Signed out', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        login,
        signup,
        logout,
        wishlist,
        toggleWishlist,
        bookings,
        addBooking,
        payBalance,
        cancelBooking,
        authModal,
        setAuthModal,
        searchOpen,
        setSearchOpen,
        toast,
        showToast,
        isSupabaseConfigured,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

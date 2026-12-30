import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import {
  addWishlistItem,
  createBookingRecord,
  fetchUserBookings,
  fetchUserProfile,
  fetchUserWishlist,
  removeWishlistItem,
  updateBookingByRef,
  upsertUserProfile,
} from '../lib/api.js';
import { PACKAGES } from '../data/packages.js';
import { formatPhoneDisplay } from '../utils/phone.js';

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
  return { ...booking, image: match?.image || '/images/hero-himalaya.webp' };
}

function normalizeUser(authUser, profileRow = null) {
  if (!authUser) return null;
  const authEmail = authUser.email || '';
  const authPhone = authUser.phone ? (authUser.phone.startsWith('+') ? authUser.phone : `+${authUser.phone}`) : '';
  const emailVerified = Boolean(authEmail && (authUser.email_confirmed_at || authUser.confirmed_at));
  const phoneVerified = Boolean(authPhone && authUser.phone_confirmed_at);

  const metaName = authUser.user_metadata?.full_name?.trim() || '';
  const profileName = profileRow?.full_name?.trim() || '';
  const fallbackName = authEmail
    ? authEmail.split('@')[0]
    : authPhone
      ? formatPhoneDisplay(authPhone)
      : 'Traveler';

  // Legacy accounts created with a name before onboarding_completed existed should skip onboarding
  const hasProfileRow = Boolean(profileRow);
  const onboardingCompleted = hasProfileRow
    ? Boolean(profileRow.onboarding_completed)
    : Boolean(metaName);

  return {
    id: authUser.id,
    name: profileName || metaName || fallbackName,
    hasCustomName: Boolean(profileName || metaName),
    email: authEmail,
    phone: authPhone,
    contactEmail: authEmail || profileRow?.email || '',
    contactPhone: authPhone || profileRow?.phone || '',
    city: profileRow?.city || '',
    emailVerified,
    phoneVerified,
    onboardingCompleted,
  };
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.wishlist, []));
  const [bookings, setBookings] = useState(() => readStorage(STORAGE_KEYS.bookings, []));
  const [authModal, setAuthModal] = useState({ open: false, mode: 'choose', returnTo: null });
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

  // Fetch profile + sync bookings & wishlist for an authenticated Supabase user
  const syncUserData = async (authUser) => {
    if (!isSupabaseConfigured || !authUser?.id) return null;

    let profileRow = null;
    try {
      profileRow = await fetchUserProfile(authUser.id);
    } catch {
      // Proceed safely if profile table read transiently fails
    }

    const normalized = normalizeUser(authUser, profileRow);
    setUser(normalized);

    try {
      const [remoteBookings, remoteWishlist] = await Promise.all([
        fetchUserBookings(authUser.id),
        fetchUserWishlist(authUser.id),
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
      // Keep local state intact if transient fetch fails
    }

    return normalized;
  };

  const refreshAuthUser = async () => {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return syncUserData(data.user);
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const authUser = data?.session?.user || null;
      if (authUser) {
        setUser(normalizeUser(authUser));
        await syncUserData(authUser);
      } else {
        setUser(null);
      }
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const authUser = session?.user || null;
      if (!authUser) {
        setUser(null);
        return;
      }
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setUser(normalizeUser(authUser));
        return;
      }
      setUser((prev) => prev?.id === authUser.id ? { ...prev, ...normalizeUser(authUser, prev.onboardingCompleted ? { full_name: prev.name, email: prev.contactEmail, phone: prev.contactPhone, city: prev.city, onboarding_completed: prev.onboardingCompleted } : null) } : normalizeUser(authUser));
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
        syncUserData(authUser);
      }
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

  // --- Unified Passwordless Auth (Email OTP + Mobile OTP) ---

  const sendEmailOtp = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
    return data;
  };

  const verifyEmailOtp = async ({ email, token }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = String(token || '').replace(/\D/g, '');
    if (cleanToken.length !== 6) {
      throw new Error('Please enter the complete 6-digit verification code.');
    }
    const { data, error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanToken,
      type: 'email',
    });
    if (error) throw error;
    if (!data?.session || !data?.user) {
      throw new Error('Verification could not establish a session. Please try again.');
    }
    const synced = await syncUserData(data.user);
    return synced || normalizeUser(data.user);
  };

  const sendPhoneOtp = async (e164Phone) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const { data, error } = await supabase.auth.signInWithOtp({
      phone: e164Phone,
      options: {
        shouldCreateUser: true,
      },
    });
    if (error) throw error;
    return data;
  };

  const verifyPhoneOtp = async ({ phone, token }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const cleanToken = String(token || '').replace(/\D/g, '');
    if (cleanToken.length !== 6) {
      throw new Error('Please enter the complete 6-digit verification code.');
    }
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: cleanToken,
      type: 'sms',
    });
    if (error) throw error;
    if (!data?.session || !data?.user) {
      throw new Error('Verification could not establish a session. Please try again.');
    }
    const synced = await syncUserData(data.user);
    return synced || normalizeUser(data.user);
  };

  // --- Onboarding & Profile (associated strictly with auth.users.id) ---

  const completeOnboarding = async ({ fullName, email = null, phone = null }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const authUser = sessionData?.session?.user;
    if (!authUser) {
      throw new Error('Please verify your account first.');
    }

    const cleanName = fullName.trim();
    if (!cleanName) {
      throw new Error('Full name is required.');
    }

    // Keep verified auth email/phone authoritative; only save optional values when actually provided
    const profileEmail = authUser.email || (email ? email.trim().toLowerCase() : undefined);
    const profilePhone = authUser.phone
      ? authUser.phone.startsWith('+')
        ? authUser.phone
        : `+${authUser.phone}`
      : phone
        ? phone.trim()
        : undefined;

    await upsertUserProfile({
      id: authUser.id,
      fullName: cleanName,
      email: profileEmail,
      phone: profilePhone,
      onboardingCompleted: true,
    });

    // Save display name in user_metadata (never used for authorization)
    await supabase.auth.updateUser({ data: { full_name: cleanName } }).catch(() => {});

    const updated = {
      ...normalizeUser(authUser, {
        full_name: cleanName,
        email: profileEmail || user?.contactEmail || '',
        phone: profilePhone || user?.contactPhone || '',
        city: user?.city || '',
        onboarding_completed: true,
      }),
    };
    setUser(updated);
    return updated;
  };

  const updateProfileName = async ({ fullName, city = undefined }) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      throw new Error('Please sign in first.');
    }
    const cleanName = fullName.trim();
    if (!cleanName) throw new Error('Full name cannot be empty.');
    await upsertUserProfile({
      id: user.id,
      fullName: cleanName,
      city,
      onboardingCompleted: true,
    });
    await supabase.auth.updateUser({ data: { full_name: cleanName } }).catch(() => {});
    setUser((prev) =>
      prev ? { ...prev, name: cleanName, hasCustomName: true, ...(city !== undefined ? { city } : {}) } : prev
    );
  };

  // --- Secure Account Linking (must be authenticated + verified via Supabase) ---

  const requestLinkPhone = async (e164Phone) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      throw new Error('Please sign in before linking a mobile number.');
    }
    const { data, error } = await supabase.auth.updateUser({ phone: e164Phone });
    if (error) throw error;
    return data;
  };

  const confirmLinkPhone = async ({ phone, token }) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      throw new Error('Please sign in before verifying a mobile number.');
    }
    const cleanToken = String(token || '').replace(/\D/g, '');
    if (cleanToken.length !== 6) {
      throw new Error('Please enter the complete 6-digit verification code.');
    }
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: cleanToken,
      type: 'phone_change',
    });
    if (error) throw error;
    const synced = await refreshAuthUser();
    if (synced) {
      await upsertUserProfile({
        id: synced.id,
        fullName: synced.name,
        phone: synced.phone,
        onboardingCompleted: true,
      }).catch(() => {});
    }
    return data;
  };

  const requestLinkEmail = async (email) => {
    if (!isSupabaseConfigured || !supabase || !user?.id) {
      throw new Error('Please sign in before linking an email address.');
    }
    const cleanEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.updateUser({ email: cleanEmail });
    if (error) throw error;
    return data;
  };

  // Legacy recovery support kept only for existing password-based users opening /reset-password
  const updateUserPassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Authentication backend is not configured.');
    }
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session) {
      throw new Error('Your password reset session has expired.');
    }
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    setIsPasswordRecovery(false);
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
    return data;
  };

  const openAuthModal = (returnTo = null) => {
    setAuthModal({ open: true, mode: 'choose', returnTo });
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsPasswordRecovery(false);
    setUser(null);
    showToast('Signed out', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isPasswordRecovery,
        setIsPasswordRecovery,
        sendEmailOtp,
        verifyEmailOtp,
        sendPhoneOtp,
        verifyPhoneOtp,
        completeOnboarding,
        updateProfileName,
        requestLinkPhone,
        confirmLinkPhone,
        requestLinkEmail,
        refreshAuthUser,
        updateUserPassword,
        logout,
        wishlist,
        toggleWishlist,
        bookings,
        addBooking,
        payBalance,
        cancelBooking,
        authModal,
        setAuthModal,
        openAuthModal,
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

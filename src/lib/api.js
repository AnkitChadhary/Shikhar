import { supabase } from './supabase.js';

function assertClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check your .env settings.');
  }
  return supabase;
}

function isMissingColumnError(error, columnName) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  const col = columnName.toLowerCase();
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    (msg.includes('schema cache') && msg.includes(col)) ||
    (msg.includes('column') && msg.includes(col) && msg.includes('does not exist'))
  );
}

export async function fetchUserProfile(userId) {
  const client = assertClient();
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, phone, city, onboarding_completed, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  // Gracefully fall back if onboarding_completed migration has not been applied in Supabase yet
  if (isMissingColumnError(error, 'onboarding_completed')) {
    const legacy = await client
      .from('profiles')
      .select('id, full_name, email, phone, city, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();
    if (legacy.error) throw legacy.error;
    return legacy.data
      ? {
          ...legacy.data,
          onboarding_completed: Boolean(legacy.data.full_name?.trim()),
          _legacySchema: true,
        }
      : null;
  }
  if (error) throw error;
  return data;
}

export async function upsertUserProfile({
  id,
  fullName,
  email = undefined,
  phone = undefined,
  city = undefined,
  onboardingCompleted = undefined,
}) {
  const client = assertClient();
  if (!id) throw new Error('Authenticated user ID is required.');

  const existing = await fetchUserProfile(id);
  const cleanName = (fullName || '').trim();
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : undefined;
  const cleanPhone = typeof phone === 'string' ? phone.trim() : undefined;
  const cleanCity = typeof city === 'string' ? city.trim() : undefined;

  // Never overwrite existing profile fields with empty or null values
  const fields = {};
  if (cleanName) {
    fields.full_name = cleanName;
  } else if (!existing?.full_name) {
    fields.full_name = cleanEmail ? cleanEmail.split('@')[0] : 'Traveler';
  }
  if (cleanEmail) fields.email = cleanEmail;
  if (cleanPhone) fields.phone = cleanPhone;
  if (cleanCity) fields.city = cleanCity;
  if (typeof onboardingCompleted === 'boolean' && !existing?._legacySchema) {
    fields.onboarding_completed = onboardingCompleted;
  }

  const runWrite = async (payload) => {
    if (existing) {
      return client.from('profiles').update(payload).eq('id', id);
    }
    return client.from('profiles').insert({ id, ...payload });
  };

  let activePayload = { ...fields };
  let { error } = await runWrite(activePayload);

  // PostgREST schema cache (PGRST204) / Postgres (42703) fallback if migration isn't run yet
  if (isMissingColumnError(error, 'onboarding_completed') && 'onboarding_completed' in activePayload) {
    delete activePayload.onboarding_completed;
    const retry = await runWrite(activePayload);
    error = retry.error;
  }

  // Legacy NOT NULL email constraint on INSERT prior to running the migration
  if (error && error.code === '23502' && !existing && !('email' in activePayload)) {
    activePayload = { ...activePayload, email: '' };
    const retry = await client.from('profiles').insert({ id, ...activePayload });
    error = retry.error;
  }

  // Strictly idempotent: if a concurrent request created the profile row first (PK 23505), update safely
  if (error && error.code === '23505') {
    const retryUpdate = await client.from('profiles').update(activePayload).eq('id', id);
    error = retryUpdate.error;
  }

  if (error) throw error;
}

export async function submitTripEnquiry({
  userId = null,
  name = null,
  email = null,
  phone,
  region,
  travelStyle,
  travelersCount,
  budgetPerPerson,
  preferredMonth,
  matchedPackageIds = [],
  message = null,
  source = 'trip_planner',
}) {
  const client = assertClient();
  const { error } = await client.from('trip_enquiries').insert({
    user_id: userId,
    name: name?.trim() || null,
    email: email?.trim() || null,
    phone: phone.trim(),
    region,
    travel_style: travelStyle,
    travelers_count: Number(travelersCount) || 2,
    budget_per_person: Number(budgetPerPerson) || 0,
    preferred_month: preferredMonth || null,
    matched_package_ids: matchedPackageIds,
    message: message?.trim() || null,
    source,
  });
  if (error) throw error;
}

export async function submitContactEnquiry({
  userId = null,
  name,
  email,
  phone = null,
  destinationInterest = null,
  travelDates = null,
  groupSize = null,
  message,
  source = 'contact_form',
}) {
  const client = assertClient();
  const parsedGroupSize = groupSize ? Number(groupSize) : null;
  const { error } = await client.from('contact_enquiries').insert({
    user_id: userId,
    name: name.trim(),
    email: email.trim(),
    phone: phone?.trim() || null,
    destination_interest: destinationInterest?.trim() || null,
    travel_dates: travelDates?.trim() || null,
    group_size: Number.isFinite(parsedGroupSize) && parsedGroupSize > 0 ? parsedGroupSize : null,
    message: message.trim(),
    source,
  });
  if (error) throw error;
}

export async function subscribeNewsletter(email, source = 'footer') {
  const client = assertClient();
  const { error } = await client.from('newsletter_subscribers').insert({
    email: email.trim().toLowerCase(),
    source,
  });
  // Treat duplicate email (23505) gracefully as already subscribed
  if (error && error.code !== '23505') throw error;
  return { alreadySubscribed: error?.code === '23505' };
}

export async function createBookingRecord(booking, userId = null) {
  const client = assertClient();
  const { error } = await client.from('bookings').insert({
    booking_ref: booking.id,
    user_id: userId,
    package_id: booking.packageId,
    package_title: booking.packageTitle,
    state: booking.state,
    duration_label: booking.durationLabel,
    departure_date: booking.departureDate,
    adults: booking.adults,
    kids: booking.kids,
    tier_id: booking.tierId || 'standard',
    tier_label: booking.tierLabel,
    selected_addons: booking.selectedAddOns || [],
    coupon_code: booking.couponCode || null,
    discount_amount: booking.discountAmount || 0,
    gst_amount: booking.gstAmount || 0,
    total_amount: booking.totalAmount,
    paid_amount: booking.paidAmount,
    balance_due: booking.balanceDue,
    payment_mode: booking.paymentMode || 'token',
    payment_method: booking.payMethod,
    guest_name: booking.guestName,
    guest_email: booking.guestEmail,
    guest_phone: booking.guestPhone,
    guest_city: booking.guestCity,
    special_requests: booking.specialRequests || null,
    status: booking.status,
  });
  if (error) throw error;
}

export async function updateBookingByRef(bookingRef, updates) {
  const client = assertClient();
  const { error } = await client
    .from('bookings')
    .update(updates)
    .eq('booking_ref', bookingRef);
  if (error) throw error;
}

export async function fetchUserBookings(userId) {
  const client = assertClient();
  const { data, error } = await client
    .from('bookings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((row) => ({
    id: row.booking_ref,
    packageId: row.package_id,
    packageTitle: row.package_title,
    state: row.state,
    durationLabel: row.duration_label,
    departureDate: row.departure_date,
    adults: row.adults,
    kids: row.kids,
    tierId: row.tier_id,
    tierLabel: row.tier_label,
    selectedAddOns: row.selected_addons || [],
    couponCode: row.coupon_code || '',
    discountAmount: Number(row.discount_amount || 0),
    gstAmount: Number(row.gst_amount || 0),
    totalAmount: Number(row.total_amount || 0),
    paidAmount: Number(row.paid_amount || 0),
    balanceDue: Number(row.balance_due || 0),
    paymentMode: row.payment_mode,
    payMethod: row.payment_method,
    guestName: row.guest_name,
    guestEmail: row.guest_email,
    guestPhone: row.guest_phone,
    guestCity: row.guest_city,
    specialRequests: row.special_requests || '',
    status: row.status,
    createdAt: row.created_at,
  }));
}

export async function fetchUserWishlist(userId) {
  const client = assertClient();
  const { data, error } = await client
    .from('wishlists')
    .select('package_id')
    .eq('user_id', userId);
  if (error) throw error;
  return (data || []).map((row) => row.package_id);
}

export async function addWishlistItem(userId, packageId) {
  const client = assertClient();
  const { error } = await client
    .from('wishlists')
    .upsert({ user_id: userId, package_id: packageId }, { onConflict: 'user_id,package_id' });
  if (error) throw error;
}

export async function removeWishlistItem(userId, packageId) {
  const client = assertClient();
  const { error } = await client
    .from('wishlists')
    .delete()
    .eq('user_id', userId)
    .eq('package_id', packageId);
  if (error) throw error;
}

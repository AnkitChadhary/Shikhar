import { supabase } from './supabase.js';
import {
  SAMPLE_DESTINATIONS,
  SAMPLE_GUIDES,
  SAMPLE_HOTELS,
} from '../data/customTripCatalog.js';

function classifyDbError(error) {
  if (!error) return 'unknown';
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  if (code === '42P01' || code === 'PGRST205' || code === 'PGRST202' || code === '42883') {
    return 'missing_relation_or_rpc';
  }
  if (code === '42703' || code === 'PGRST204') return 'missing_column';
  if (code === '42501' || error.status === 403) return 'rls_denied';
  if (error.status === 401 || msg.includes('jwt') || msg.includes('authentication required')) {
    return 'auth_required';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) return 'network';
  return 'validation_or_other';
}

function logDevDiagnostic(context, error, category) {
  if (import.meta.env.DEV && error) {
    console.error(`[Shikhar DB:${context}] (${category})`, {
      code: error.code,
      status: error.status,
      message: error.message,
    });
  }
}

export async function loadTripCatalog() {
  if (!supabase) {
    return {
      destinations: SAMPLE_DESTINATIONS,
      hotels: SAMPLE_HOTELS,
      guides: SAMPLE_GUIDES,
      source: 'sample_fallback',
    };
  }

  try {
    const [destRes, hotelRes, roomRes, guideRes] = await Promise.all([
      supabase.from('destinations').select('*').eq('is_active', true).order('name'),
      supabase.from('hotels').select('*').eq('status', 'active').order('name'),
      supabase.from('hotel_room_types').select('*').eq('status', 'active').order('estimated_price_per_night'),
      supabase.from('tour_guides').select('*').eq('status', 'active').order('name'),
    ]);

    const firstErr = destRes.error || hotelRes.error || roomRes.error || guideRes.error;
    if (firstErr) {
      logDevDiagnostic('loadTripCatalog', firstErr, classifyDbError(firstErr));
      return {
        destinations: SAMPLE_DESTINATIONS,
        hotels: SAMPLE_HOTELS,
        guides: SAMPLE_GUIDES,
        source: 'sample_fallback',
      };
    }

    if (!destRes.data?.length) {
      return {
        destinations: SAMPLE_DESTINATIONS,
        hotels: SAMPLE_HOTELS,
        guides: SAMPLE_GUIDES,
        source: 'sample_fallback',
      };
    }

    const roomsByHotel = new Map();
    (roomRes.data || []).forEach((rm) => {
      if (!roomsByHotel.has(rm.hotel_id)) roomsByHotel.set(rm.hotel_id, []);
      roomsByHotel.get(rm.hotel_id).push(rm);
    });

    const hotels = (hotelRes.data || []).map((h) => ({
      ...h,
      rooms: roomsByHotel.get(h.id) || [],
    }));

    return {
      destinations: destRes.data,
      hotels: hotels.length ? hotels : SAMPLE_HOTELS,
      guides: guideRes.data?.length ? guideRes.data : SAMPLE_GUIDES,
      source: 'supabase',
    };
  } catch (err) {
    logDevDiagnostic('loadTripCatalog', err, classifyDbError(err));
    return {
      destinations: SAMPLE_DESTINATIONS,
      hotels: SAMPLE_HOTELS,
      guides: SAMPLE_GUIDES,
      source: 'sample_fallback',
    };
  }
}

export async function submitCustomTripRequest(payload) {
  if (!supabase) {
    throw new Error("We couldn't load the booking service. Please try again.");
  }

  const { data, error } = await supabase.rpc('create_custom_trip_request', payload);
  if (error) {
    const category = classifyDbError(error);
    logDevDiagnostic('submitCustomTripRequest', error, category);

    if (category === 'auth_required') {
      throw new Error('Please sign in with Email or Mobile OTP before submitting your request.');
    }
    if (category === 'network') {
      throw new Error('Network error while connecting. Please check your internet and try again.');
    }
    if (category === 'missing_relation_or_rpc' || category === 'missing_column' || category === 'rls_denied') {
      const err = new Error("We couldn't load the booking service. Please try again.");
      err.code = category;
      throw err;
    }
    // Preserve friendly business-rule validation messages raised by the Postgres RPC
    throw new Error(error.message || "We couldn't submit your booking request. Please try again.");
  }
  return data;
}

// PostgREST returns reverse embeds via composite FKs (e.g. (trip_request_id, user_id))
// as arrays ([{ ... }]) even when trip_request_id is UNIQUE. Unwrap safely to one object.
function unwrapSingle(value) {
  if (Array.isArray(value)) return value.length > 0 ? value[0] : null;
  return value ?? null;
}

export function normalizeTripRequest(req) {
  if (!req || typeof req !== 'object') return req;
  const rawHotel = unwrapSingle(req.hotel_booking_requests);
  const rawTransport = unwrapSingle(req.transport_requests);
  const rawGuide = unwrapSingle(req.guide_requests);

  return {
    ...req,
    destinations: unwrapSingle(req.destinations),
    hotel_booking_requests: rawHotel
      ? {
          ...rawHotel,
          hotels: unwrapSingle(rawHotel.hotels),
          hotel_room_types: unwrapSingle(rawHotel.hotel_room_types),
        }
      : null,
    transport_requests: rawTransport,
    guide_requests: rawGuide
      ? {
          ...rawGuide,
          tour_guides: unwrapSingle(rawGuide.tour_guides),
        }
      : null,
  };
}

export async function fetchMyTripRequests(userId) {
  if (!supabase || !userId) return { items: [], serviceUnavailable: false, errorMessage: null };

  const { data, error } = await supabase
    .from('trip_requests')
    .select(`
      *,
      destinations (id, name, state, image_url),
      hotel_booking_requests (
        id, hotel_id, room_type_id, check_in, check_out, rooms, guests,
        estimated_amount, provider_confirmation_ref, status,
        hotels (id, name, category, address),
        hotel_room_types (id, room_name, max_occupancy, estimated_price_per_night)
      ),
      transport_requests (
        id, trip_type, pickup_option, pickup_city, pickup_location, destination,
        departure_date, departure_time, return_date, return_pickup_location,
        return_destination, return_time, vehicle_type, passengers,
        special_requests, estimated_amount, provider_confirmation_ref, status
      ),
      guide_requests (
        id, guide_id, destination_id, guide_language, preferred_activities,
        start_date, end_date, group_size, special_requirements,
        estimated_amount, provider_confirmation_ref, status,
        tour_guides (id, name, specialization, languages)
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    const category = classifyDbError(error);
    logDevDiagnostic('fetchMyTripRequests', error, category);
    if (category === 'auth_required') {
      throw new Error('Please sign in again to view your bookings.');
    }
    if (category === 'network') {
      throw new Error('Network error while loading your bookings. Please check your connection and try again.');
    }
    if (category === 'missing_relation_or_rpc' || category === 'missing_column' || category === 'rls_denied') {
      return {
        items: [],
        serviceUnavailable: true,
        errorMessage: "We couldn't load your booking details right now. Please try again.",
      };
    }
    throw new Error(error.message || "We couldn't load your booking details right now. Please try again.");
  }
  return {
    items: (data || []).map(normalizeTripRequest),
    serviceUnavailable: false,
    errorMessage: null,
  };
}

export async function requestTripCancellation(tripRequestId, reason = '') {
  if (!supabase) {
    throw new Error("We couldn't load the booking service. Please try again.");
  }
  const { error } = await supabase.rpc('request_trip_cancellation', {
    p_trip_request_id: tripRequestId,
    p_reason: reason.trim() || null,
  });
  if (error) {
    const category = classifyDbError(error);
    logDevDiagnostic('requestTripCancellation', error, category);
    if (category === 'auth_required') {
      throw new Error('Please sign in again before requesting cancellation.');
    }
    if (category === 'network') {
      throw new Error('Network error while connecting. Please check your internet and try again.');
    }
    if (category === 'missing_relation_or_rpc' || category === 'missing_column' || category === 'rls_denied') {
      throw new Error("We couldn't load the booking service. Please try again.");
    }
    throw new Error(error.message || 'Could not submit cancellation request. Please try again.');
  }
}

// --- Admin operations (strictly protected by Supabase RLS + app_metadata.role = 'admin') ---

export async function checkIsAdminUser() {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  const role = data?.session?.user?.app_metadata?.role;
  return role === 'admin';
}

export async function adminFetchAllTripRequests() {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('trip_requests')
    .select(`
      *,
      destinations (id, name, state),
      hotel_booking_requests (*, hotels (name, category), hotel_room_types (room_name)),
      transport_requests (*),
      guide_requests (*, tour_guides (name, specialization))
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(normalizeTripRequest);
}

export async function adminUpdateSubServiceStatus({ table, id, status, providerRef }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const allowed = ['hotel_booking_requests', 'transport_requests', 'guide_requests'];
  if (!allowed.includes(table)) throw new Error('Invalid service table.');

  const updates = { status };
  if (providerRef !== undefined) {
    updates.provider_confirmation_ref = providerRef.trim() || null;
  }
  const { error } = await supabase.from(table).update(updates).eq('id', id);
  if (error) throw error;
}

export async function adminUpdateTripStatus({ tripRequestId, newStatus, confirmedTotal, note }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.rpc('admin_update_trip_status', {
    p_trip_request_id: tripRequestId,
    p_new_status: newStatus,
    p_confirmed_total: confirmedTotal !== '' && confirmedTotal != null ? Number(confirmedTotal) : null,
    p_note: note || null,
  });
  if (error) throw error;
}

export async function adminCreateHotel(hotel) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const id = `htl-${hotel.destination_id}-${Date.now().toString(36)}`;
  const { error } = await supabase.from('hotels').insert({
    id,
    destination_id: hotel.destination_id,
    name: hotel.name.trim(),
    description: hotel.description.trim(),
    category: hotel.category,
    address: hotel.address.trim(),
    amenities: hotel.amenities,
    images: hotel.images?.length ? hotel.images : ['/images/manali.webp'],
    status: 'active',
    is_sample: false,
  });
  if (error) throw error;
  return id;
}

export async function adminCreateRoomType(room) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const id = `rm-${Date.now().toString(36)}`;
  const { error } = await supabase.from('hotel_room_types').insert({
    id,
    hotel_id: room.hotel_id,
    room_name: room.room_name.trim(),
    max_occupancy: Number(room.max_occupancy) || 2,
    estimated_price_per_night: Number(room.estimated_price_per_night) || 0,
    currency: 'INR',
    status: 'active',
    is_sample: false,
  });
  if (error) throw error;
}

export async function adminCreateGuide(guide) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const id = `gd-${guide.destination_id}-${Date.now().toString(36)}`;
  const { error } = await supabase.from('tour_guides').insert({
    id,
    name: guide.name.trim(),
    destination_id: guide.destination_id,
    languages: guide.languages,
    specialization: guide.specialization,
    experience_description: guide.experience_description.trim(),
    estimated_daily_rate: Number(guide.estimated_daily_rate) || 0,
    currency: 'INR',
    availability_label: 'Request to confirm availability',
    status: 'active',
    is_sample: false,
  });
  if (error) throw error;
}

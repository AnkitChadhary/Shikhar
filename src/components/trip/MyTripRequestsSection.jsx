import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Building2, Calendar, Car, Compass, Loader2, MapPin, MessageCircle } from 'lucide-react';
import { fetchMyTripRequests, requestTripCancellation } from '../../lib/tripApi.js';
import { useApp } from '../../context/AppContext.jsx';
import { buildWhatsAppUrl } from '../../config/site.js';
import { formatINR } from '../../utils/format.js';

const STATUS_STYLE = {
  Pending: 'bg-amber-100 text-amber-800',
  'Under Review': 'bg-sky-100 text-sky-800',
  'Awaiting Confirmation': 'bg-indigo-100 text-indigo-800',
  Confirmed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-rose-100 text-rose-700',
  Completed: 'bg-slate-200 text-slate-800',
};

function unwrapSingle(value) {
  if (Array.isArray(value)) return value.length > 0 ? value[0] : null;
  return value ?? null;
}

function formatTripType(tripType) {
  if (tripType === 'one_way') return 'One Way';
  if (tripType === 'round_trip') return 'Round Trip';
  return null;
}

function formatPickupOption(opt) {
  if (opt === 'home_pickup') return 'Home pickup';
  if (opt === 'designated_point') return 'Designated pickup hub';
  return null;
}

function hasAmount(value) {
  return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
}

export default function MyTripRequestsSection() {
  const { user, openAuthModal, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetchMyTripRequests(user.id);
      if (res.serviceUnavailable) {
        setItems([]);
        setLoadError(res.errorMessage || "We couldn't load your booking details right now. Please try again.");
      } else {
        setItems(res.items || []);
      }
    } catch (err) {
      setItems([]);
      const msg = err?.message || "We couldn't load your booking details right now. Please try again.";
      setLoadError(msg);
      showToast(msg, 'info');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleRequestCancel = async (id) => {
    setBusyId(id);
    try {
      await requestTripCancellation(id, cancelReason);
      setCancelTarget(null);
      setCancelReason('');
      await load();
      showToast('Cancellation request sent for admin review.');
    } catch (err) {
      showToast(err?.message || 'Could not submit cancellation request.', 'info');
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E6E1] p-8 text-center space-y-3">
        <h3 className="text-lg font-bold text-[#0B2E33]">Track your custom trip requests</h3>
        <p className="text-sm text-[#55615E] max-w-md mx-auto">
          Sign in with Email OTP or Mobile OTP to track booking statuses, hotels, transport, and
          guides.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('/journeys')}
          className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E6E1] p-8 flex items-center justify-center gap-2 text-sm text-[#55615E]">
        <Loader2 className="w-4 h-4 animate-spin text-[#42AF90]" />
        Loading your custom trip requests...
      </div>
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="rounded-3xl bg-amber-50 border border-amber-200 p-6 text-center space-y-3">
        <p className="text-sm font-semibold text-amber-900 inline-flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
          {loadError}
        </p>
        <div>
          <button
            type="button"
            onClick={load}
            className="rounded-full bg-[#0B2E33] text-white px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#E4E6E1] p-8 text-center space-y-3">
        <h3 className="text-lg font-bold text-[#0B2E33]">No custom trip requests yet</h3>
        <p className="text-sm text-[#55615E]">
          Build a complete Himalayan trip or book a standalone hotel, cab, or guide.
        </p>
        <Link
          to="/plan"
          className="inline-flex rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold"
        >
          Customize a Trip
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((req) => {
        const destination = unwrapSingle(req.destinations);
        const hotel = unwrapSingle(req.hotel_booking_requests);
        const hotelInfo = hotel ? unwrapSingle(hotel.hotels) : null;
        const roomInfo = hotel ? unwrapSingle(hotel.hotel_room_types) : null;
        const tr = unwrapSingle(req.transport_requests);
        const gd = unwrapSingle(req.guide_requests);
        const guideInfo = gd ? unwrapSingle(gd.tour_guides) : null;

        const tripTypeLabel = tr ? formatTripType(tr.trip_type) : null;
        const pickupOptionLabel = tr ? formatPickupOption(tr.pickup_option) : null;

        const hotelRequired = req.booking_type === 'complete_trip' || req.booking_type === 'hotel_only';
        const transportRequired = req.booking_type === 'transport_only';
        const guideRequired = req.booking_type === 'guide_only';

        const canCancel =
          !req.cancellation_requested &&
          ['Pending', 'Under Review', 'Awaiting Confirmation', 'Confirmed'].includes(req.status);

        return (
          <article
            key={req.id}
            className="bg-white rounded-3xl border border-[#E4E6E1] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-[#55615E]">{req.booking_reference}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_STYLE[req.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {req.status}
                  </span>
                  <span className="rounded-full bg-[#EEF3EF] text-[#134E4A] px-2.5 py-0.5 text-[10px] font-semibold uppercase">
                    {req.booking_type.replace(/_/g, ' ')}
                  </span>
                  {req.cancellation_requested && req.status !== 'Cancelled' && (
                    <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-[10px] font-semibold">
                      Cancellation Requested
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#0B2E33] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#42AF90]" />
                  {destination?.name || req.destination_id}
                </h3>
                <p className="text-xs text-[#55615E] mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#42AF90]" />
                    {req.start_date} → {req.end_date}
                  </span>
                  <span>
                    {req.adults} {req.adults === 1 ? 'Adult' : 'Adults'}
                    {req.children > 0 ? `, ${req.children} ${req.children === 1 ? 'Child' : 'Children'}` : ''}
                  </span>
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <p className="text-[11px] text-[#55615E]">
                  {req.confirmed_total != null ? 'Confirmed Total' : 'Estimated Total'}
                </p>
                <p className="text-xl font-bold text-[#0B2E33]">
                  {formatINR(req.confirmed_total ?? req.estimated_total)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-3 border-t border-[#E4E6E1]">
              {/* Hotel Details */}
              <div className="rounded-2xl bg-[#FAF9F5] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#42AF90]" /> Hotel
                  </p>
                  {hotel?.status && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[hotel.status] || 'bg-slate-100 text-slate-700'}`}>
                      {hotel.status}
                    </span>
                  )}
                </div>
                {hotel ? (
                  <div className="text-[#55615E] space-y-1">
                    <p className="font-semibold text-[#151A18]">
                      {hotelInfo?.name || 'Hotel details unavailable'}
                    </p>
                    <p>{roomInfo?.room_name || 'Room type unavailable'}</p>
                    {(hotel.check_in || hotel.check_out) && (
                      <p>
                        {hotel.check_in || '—'} → {hotel.check_out || '—'}
                      </p>
                    )}
                    <p>
                      {hotel.rooms != null ? `${hotel.rooms} ${hotel.rooms === 1 ? 'room' : 'rooms'}` : 'Rooms unavailable'}
                      {' · '}
                      {hotel.guests != null ? `${hotel.guests} ${hotel.guests === 1 ? 'guest' : 'guests'}` : 'Guests unavailable'}
                    </p>
                    {hasAmount(hotel.estimated_amount) && (
                      <p className="font-semibold text-[#0B2E33] pt-0.5">
                        Est. {formatINR(hotel.estimated_amount)}
                      </p>
                    )}
                  </div>
                ) : hotelRequired ? (
                  <p className="text-amber-800">
                    Hotel details could not be loaded. Please retry or contact support.
                  </p>
                ) : (
                  <p className="text-[#55615E]">Not included</p>
                )}
              </div>

              {/* Transportation Details */}
              <div className="rounded-2xl bg-[#FAF9F5] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-[#42AF90]" /> Transport
                  </p>
                  {tr?.status && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[tr.status] || 'bg-slate-100 text-slate-700'}`}>
                      {tr.status}
                    </span>
                  )}
                </div>
                {tr ? (
                  <div className="text-[#55615E] space-y-1">
                    <p className="font-semibold text-[#151A18]">
                      {tripTypeLabel || 'Trip type unavailable'}
                      {tr.vehicle_type ? ` · ${tr.vehicle_type}` : ''}
                    </p>
                    <p>
                      From: {tr.pickup_city || '—'}
                      {tr.pickup_location ? `, ${tr.pickup_location}` : ''}
                      {pickupOptionLabel ? ` (${pickupOptionLabel})` : ''}
                    </p>
                    <p>To: {tr.destination || '—'}</p>
                    <p>
                      Departure: {tr.departure_date || '—'}
                      {tr.departure_time ? ` at ${tr.departure_time}` : ''}
                    </p>
                    {tr.trip_type === 'round_trip' && (
                      <p>
                        Return: {tr.return_date || '—'}
                        {tr.return_time ? ` at ${tr.return_time}` : ''}
                      </p>
                    )}
                    {hasAmount(tr.estimated_amount) && (
                      <p className="font-semibold text-[#0B2E33] pt-0.5">
                        Est. {formatINR(tr.estimated_amount)}
                      </p>
                    )}
                  </div>
                ) : transportRequired ? (
                  <p className="text-amber-800">
                    Transport details could not be loaded. Please retry or contact support.
                  </p>
                ) : (
                  <p className="text-[#55615E]">Not included</p>
                )}
              </div>

              {/* Tour Guide Details */}
              <div className="rounded-2xl bg-[#FAF9F5] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#42AF90]" /> Tour Guide
                  </p>
                  {gd?.status && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[gd.status] || 'bg-slate-100 text-slate-700'}`}>
                      {gd.status}
                    </span>
                  )}
                </div>
                {gd ? (
                  <div className="text-[#55615E] space-y-1">
                    <p className="font-semibold text-[#151A18]">
                      {guideInfo?.name || 'Guide details unavailable'}
                    </p>
                    <p>Language: {gd.guide_language || 'Not specified'}</p>
                    {(gd.start_date || gd.end_date) && (
                      <p>
                        {gd.start_date || '—'} → {gd.end_date || '—'}
                      </p>
                    )}
                    <p>
                      Group size:{' '}
                      {gd.group_size != null
                        ? `${gd.group_size} ${gd.group_size === 1 ? 'traveler' : 'travelers'}`
                        : 'Not specified'}
                    </p>
                    {hasAmount(gd.estimated_amount) && (
                      <p className="font-semibold text-[#0B2E33] pt-0.5">
                        Est. {formatINR(gd.estimated_amount)}
                      </p>
                    )}
                  </div>
                ) : guideRequired ? (
                  <p className="text-amber-800">
                    Tour guide details could not be loaded. Please retry or contact support.
                  </p>
                ) : (
                  <p className="text-[#55615E]">Not included</p>
                )}
              </div>
            </div>

            {cancelTarget === req.id ? (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 space-y-2.5">
                <input
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Optional reason for cancellation request..."
                  className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busyId === req.id}
                    onClick={() => handleRequestCancel(req.id)}
                    className="rounded-full bg-rose-600 text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    {busyId === req.id ? 'Submitting...' : 'Submit Cancellation Request'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelTarget(null)}
                    className="rounded-full border border-rose-200 px-4 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    Keep Trip
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {canCancel && (
                  <button
                    type="button"
                    onClick={() => setCancelTarget(req.id)}
                    className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                  >
                    Request Cancellation
                  </button>
                )}
                <a
                  href={buildWhatsAppUrl(
                    `Hi Shikhar team, I have a question regarding booking reference ${req.booking_reference}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E4A] hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#42AF90]" />
                  Contact Support
                </a>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

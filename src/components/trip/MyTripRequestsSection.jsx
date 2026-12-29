import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, Car, Compass, Loader2, MapPin, MessageCircle } from 'lucide-react';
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

export default function MyTripRequestsSection() {
  const { user, openAuthModal, showToast } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serviceUnavailable, setServiceUnavailable] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetchMyTripRequests(user.id);
      setItems(res.items || []);
      setServiceUnavailable(Boolean(res.serviceUnavailable));
    } catch {
      showToast("We couldn't load the booking service. Please try again.", 'info');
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

  if (serviceUnavailable) {
    return (
      <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 text-center space-y-3">
        <p className="text-sm font-semibold text-amber-900">
          We couldn&apos;t load the booking service. Please try again.
        </p>
        <button
          type="button"
          onClick={load}
          className="rounded-full bg-[#0B2E33] text-white px-5 py-2 text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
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
        const hotel = req.hotel_booking_requests;
        const tr = req.transport_requests;
        const gd = req.guide_requests;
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
                    {req.booking_type.replace('_', ' ')}
                  </span>
                  {req.cancellation_requested && req.status !== 'Cancelled' && (
                    <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-[10px] font-semibold">
                      Cancellation Requested
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-[#0B2E33] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#42AF90]" />
                  {req.destinations?.name || req.destination_id}
                </h3>
                <p className="text-xs text-[#55615E] mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#42AF90]" />
                    {req.start_date} → {req.end_date}
                  </span>
                  <span>
                    {req.adults} Adults{req.children > 0 ? `, ${req.children} Children` : ''}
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
              <div className="rounded-2xl bg-[#FAF9F5] p-3">
                <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5 mb-1">
                  <Building2 className="w-3.5 h-3.5 text-[#42AF90]" /> Hotel
                </p>
                {hotel ? (
                  <p className="text-[#55615E]">
                    {hotel.hotels?.name} ({hotel.hotel_room_types?.room_name}) · {hotel.status}
                  </p>
                ) : (
                  <p className="text-[#55615E]">Not included</p>
                )}
              </div>

              <div className="rounded-2xl bg-[#FAF9F5] p-3">
                <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5 mb-1">
                  <Car className="w-3.5 h-3.5 text-[#42AF90]" /> Transport
                </p>
                {tr ? (
                  <p className="text-[#55615E]">
                    {tr.trip_type === 'round_trip' ? 'Round-trip' : 'One-way'} {tr.vehicle_type} ·{' '}
                    {tr.status}
                  </p>
                ) : (
                  <p className="text-[#55615E]">Not included</p>
                )}
              </div>

              <div className="rounded-2xl bg-[#FAF9F5] p-3">
                <p className="font-semibold text-[#0B2E33] flex items-center gap-1.5 mb-1">
                  <Compass className="w-3.5 h-3.5 text-[#42AF90]" /> Tour Guide
                </p>
                {gd ? (
                  <p className="text-[#55615E]">
                    {gd.tour_guides?.name} · {gd.guide_language} · {gd.status}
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

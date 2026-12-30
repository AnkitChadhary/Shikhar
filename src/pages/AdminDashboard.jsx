import React, { useEffect, useState } from 'react';
import {
  Building2,
  Car,
  Compass,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import {
  adminCreateGuide,
  adminCreateHotel,
  adminCreateRoomType,
  adminFetchAllTripRequests,
  adminUpdateSubServiceStatus,
  adminUpdateTripStatus,
  checkIsAdminUser,
  loadTripCatalog,
} from '../lib/tripApi.js';
import { GUIDE_CATEGORIES, HOTEL_CATEGORIES, TRIP_STATUSES } from '../data/customTripCatalog.js';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/format.js';

export default function AdminDashboard() {
  const { user, openAuthModal, showToast } = useApp();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState('requests'); // 'requests' | 'catalog'
  const [requests, setRequests] = useState([]);
  const [catalog, setCatalog] = useState({ destinations: [], hotels: [], guides: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Quick-add forms
  const [hotelForm, setHotelForm] = useState({
    destination_id: 'manali',
    name: '',
    description: '',
    category: 'Standard',
    address: '',
    amenitiesText: 'Wi-Fi, Breakfast, Heater',
  });
  const [roomForm, setRoomForm] = useState({
    hotel_id: '',
    room_name: '',
    max_occupancy: 2,
    estimated_price_per_night: 3500,
  });
  const [guideForm, setGuideForm] = useState({
    destination_id: 'manali',
    name: '',
    languagesText: 'Hindi, English',
    specialization: 'Local sightseeing',
    experience_description: '',
    estimated_daily_rate: 1800,
  });

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [reqs, cat] = await Promise.all([
        adminFetchAllTripRequests(),
        loadTripCatalog(),
      ]);
      setRequests(reqs);
      setCatalog(cat);
      if (!roomForm.hotel_id && cat.hotels?.[0]?.id) {
        setRoomForm((p) => ({ ...p, hotel_id: cat.hotels[0].id }));
      }
    } catch (err) {
      setError(err?.message || 'Could not load admin data. Ensure migrations are applied.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    setChecking(true);
    checkIsAdminUser().then((ok) => {
      if (!active) return;
      setIsAdmin(ok);
      setChecking(false);
      if (ok) loadAdminData();
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleSubUpdate = async ({ table, id, status }) => {
    try {
      await adminUpdateSubServiceStatus({ table, id, status });
      await loadAdminData();
      showToast(`Service status updated to ${status}.`);
    } catch (err) {
      showToast(err?.message || 'Update failed.', 'info');
    }
  };

  const handleTripStatus = async ({ tripRequestId, newStatus }) => {
    try {
      await adminUpdateTripStatus({ tripRequestId, newStatus });
      await loadAdminData();
      showToast(`Trip status updated to ${newStatus}.`);
    } catch (err) {
      showToast(err?.message || 'Status update blocked.', 'info');
    }
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    try {
      await adminCreateHotel({
        ...hotelForm,
        amenities: hotelForm.amenitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setHotelForm((p) => ({ ...p, name: '', description: '', address: '' }));
      await loadAdminData();
      showToast('Hotel added!');
    } catch (err) {
      showToast(err?.message || 'Could not create hotel.', 'info');
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      await adminCreateRoomType(roomForm);
      setRoomForm((p) => ({ ...p, room_name: '' }));
      await loadAdminData();
      showToast('Room type added!');
    } catch (err) {
      showToast(err?.message || 'Could not create room type.', 'info');
    }
  };

  const handleAddGuide = async (e) => {
    e.preventDefault();
    try {
      await adminCreateGuide({
        ...guideForm,
        languages: guideForm.languagesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setGuideForm((p) => ({ ...p, name: '', experience_description: '' }));
      await loadAdminData();
      showToast('Guide added!');
    } catch (err) {
      showToast(err?.message || 'Could not create guide.', 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo title="Admin Booking Management" path="/admin" noIndex />

      {checking ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-[#55615E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#42AF90]" />
          Verifying admin authorization...
        </div>
      ) : !user || !isAdmin ? (
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-[#E4E6E1] p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#0B2E33]">Admin Access Required</h1>
          <p className="text-sm text-[#55615E] leading-relaxed">
            This dashboard is protected by server-verified Supabase JWT claims (
            <code>app_metadata.role = &apos;admin&apos;</code>). Frontend flags are never trusted.
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => openAuthModal('/admin')}
              className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#42AF90]">
                Operations Console
              </p>
              <h1 className="font-editorial text-4xl font-semibold text-[#0B2E33] mt-1">
                Admin Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex bg-white border border-[#E4E6E1] rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setTab('requests')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    tab === 'requests' ? 'bg-[#0B2E33] text-white' : 'text-[#55615E]'
                  }`}
                >
                  Requests ({requests.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('catalog')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    tab === 'catalog' ? 'bg-[#0B2E33] text-white' : 'text-[#55615E]'
                  }`}
                >
                  Hotels &amp; Guides
                </button>
              </div>
              <button
                type="button"
                onClick={loadAdminData}
                aria-label="Refresh admin data"
                className="p-2.5 rounded-full border border-[#E4E6E1] bg-white hover:bg-[#EEF3EF] cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#E4E6E1] p-10 text-center text-sm text-[#55615E]">
                  No incoming trip requests yet.
                </div>
              ) : (
                requests.map((req) => {
                  const hotel = req.hotel_booking_requests;
                  const tr = req.transport_requests;
                  const gd = req.guide_requests;
                  return (
                    <article
                      key={req.id}
                      className="bg-white rounded-3xl border border-[#E4E6E1] p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-[#0B2E33]">
                              {req.booking_reference}
                            </span>
                            <span className="rounded-full bg-[#EEF3EF] text-[#134E4A] px-2.5 py-0.5 font-semibold uppercase text-[10px]">
                              {req.booking_type.replace('_', ' ')}
                            </span>
                            {req.cancellation_requested && (
                              <span className="rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 font-semibold text-[10px]">
                                Cancel Requested
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-[#0B2E33] mt-1">
                            {req.destinations?.name || req.destination_id} · {req.start_date} →{' '}
                            {req.end_date} ({req.adults}A
                            {req.children > 0 ? `, ${req.children}C` : ''})
                          </p>
                          <p className="text-xs text-[#55615E]">
                            Est. {formatINR(req.estimated_total)}
                            {req.cancellation_reason ? ` · Cancel reason: ${req.cancellation_reason}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={req.status}
                            aria-label="Update master trip status"
                            onChange={(e) =>
                              handleTripStatus({ tripRequestId: req.id, newStatus: e.target.value })
                            }
                            className="rounded-full border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2 text-xs font-semibold"
                          >
                            {TRIP_STATUSES.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        {hotel && (
                          <div className="rounded-2xl bg-[#FAF9F5] p-3 space-y-2">
                            <p className="font-bold text-[#0B2E33] flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-[#42AF90]" />
                              {hotel.hotels?.name}
                            </p>
                            <p className="text-[#55615E]">
                              {hotel.hotel_room_types?.room_name} · {hotel.rooms} room(s)
                            </p>
                            <select
                              value={hotel.status}
                              onChange={(e) =>
                                handleSubUpdate({
                                  table: 'hotel_booking_requests',
                                  id: hotel.id,
                                  status: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#E4E6E1] bg-white px-2.5 py-1.5 font-medium"
                            >
                              {TRIP_STATUSES.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {tr && (
                          <div className="rounded-2xl bg-[#FAF9F5] p-3 space-y-2">
                            <p className="font-bold text-[#0B2E33] flex items-center gap-1">
                              <Car className="w-3.5 h-3.5 text-[#42AF90]" />
                              {tr.trip_type === 'round_trip'
                                ? 'Round Trip'
                                : tr.trip_type === 'one_way'
                                  ? 'One Way'
                                  : 'Trip type unavailable'}{' '}
                              {tr.vehicle_type}
                            </p>
                            <p className="text-[#55615E]">
                              {tr.pickup_city} ({tr.pickup_option}) → {tr.destination}
                            </p>
                            <select
                              value={tr.status}
                              onChange={(e) =>
                                handleSubUpdate({
                                  table: 'transport_requests',
                                  id: tr.id,
                                  status: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#E4E6E1] bg-white px-2.5 py-1.5 font-medium"
                            >
                              {TRIP_STATUSES.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {gd && (
                          <div className="rounded-2xl bg-[#FAF9F5] p-3 space-y-2">
                            <p className="font-bold text-[#0B2E33] flex items-center gap-1">
                              <Compass className="w-3.5 h-3.5 text-[#42AF90]" />
                              {gd.tour_guides?.name}
                            </p>
                            <p className="text-[#55615E]">
                              {gd.guide_language} · {gd.start_date} → {gd.end_date}
                            </p>
                            <select
                              value={gd.status}
                              onChange={(e) =>
                                handleSubUpdate({
                                  table: 'guide_requests',
                                  id: gd.id,
                                  status: e.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-[#E4E6E1] bg-white px-2.5 py-1.5 font-medium"
                            >
                              {TRIP_STATUSES.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {tab === 'catalog' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add Hotel */}
              <form
                onSubmit={handleAddHotel}
                className="bg-white rounded-3xl border border-[#E4E6E1] p-6 space-y-3"
              >
                <h2 className="font-bold text-[#0B2E33] flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#42AF90]" /> Add Hotel
                </h2>
                <select
                  value={hotelForm.destination_id}
                  onChange={(e) => setHotelForm((p) => ({ ...p, destination_id: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                >
                  {catalog.destinations.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Hotel Name"
                  value={hotelForm.name}
                  onChange={(e) => setHotelForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <select
                  value={hotelForm.category}
                  onChange={(e) => setHotelForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                >
                  {HOTEL_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Address"
                  value={hotelForm.address}
                  onChange={(e) => setHotelForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Short description"
                  value={hotelForm.description}
                  onChange={(e) => setHotelForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Amenities (comma separated)"
                  value={hotelForm.amenitiesText}
                  onChange={(e) => setHotelForm((p) => ({ ...p, amenitiesText: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#42AF90] text-white py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Save Hotel
                </button>
              </form>

              {/* Add Room Type */}
              <form
                onSubmit={handleAddRoom}
                className="bg-white rounded-3xl border border-[#E4E6E1] p-6 space-y-3"
              >
                <h2 className="font-bold text-[#0B2E33] flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#42AF90]" /> Add Room Type
                </h2>
                <select
                  value={roomForm.hotel_id}
                  onChange={(e) => setRoomForm((p) => ({ ...p, hotel_id: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                >
                  {catalog.hotels.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Room Name (e.g. Deluxe Valley View)"
                  value={roomForm.room_name}
                  onChange={(e) => setRoomForm((p) => ({ ...p, room_name: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  max={12}
                  required
                  placeholder="Max occupancy"
                  value={roomForm.max_occupancy}
                  onChange={(e) => setRoomForm((p) => ({ ...p, max_occupancy: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="Estimated price per night (INR)"
                  value={roomForm.estimated_price_per_night}
                  onChange={(e) =>
                    setRoomForm((p) => ({ ...p, estimated_price_per_night: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#42AF90] text-white py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Save Room Type
                </button>
              </form>

              {/* Add Guide */}
              <form
                onSubmit={handleAddGuide}
                className="bg-white rounded-3xl border border-[#E4E6E1] p-6 space-y-3"
              >
                <h2 className="font-bold text-[#0B2E33] flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#42AF90]" /> Add Tour Guide
                </h2>
                <select
                  value={guideForm.destination_id}
                  onChange={(e) => setGuideForm((p) => ({ ...p, destination_id: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                >
                  {catalog.destinations.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Guide Name / Provider"
                  value={guideForm.name}
                  onChange={(e) => setGuideForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <select
                  value={guideForm.specialization}
                  onChange={(e) => setGuideForm((p) => ({ ...p, specialization: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                >
                  {GUIDE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <input
                  placeholder="Languages (comma separated)"
                  value={guideForm.languagesText}
                  onChange={(e) => setGuideForm((p) => ({ ...p, languagesText: e.target.value }))}
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Experience summary"
                  value={guideForm.experience_description}
                  onChange={(e) =>
                    setGuideForm((p) => ({ ...p, experience_description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="Estimated daily rate (INR)"
                  value={guideForm.estimated_daily_rate}
                  onChange={(e) =>
                    setGuideForm((p) => ({ ...p, estimated_daily_rate: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#E4E6E1] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#42AF90] text-white py-2.5 text-sm font-semibold cursor-pointer"
                >
                  Save Guide
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

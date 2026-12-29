import React, { useMemo, useState } from 'react';
import { Building2, Check, Info, MapPin, ShieldCheck, Users } from 'lucide-react';
import { HOTEL_CATEGORIES } from '../../data/customTripCatalog.js';
import { formatINR } from '../../utils/format.js';

export function nightsBetween(startDate, endDate) {
  if (!startDate || !endDate) return 1;
  const s = new Date(startDate + 'T00:00:00');
  const e = new Date(endDate + 'T00:00:00');
  const diff = Math.round((e - s) / 86400000);
  return Math.max(1, diff);
}

export default function HotelStep({
  hotels,
  destinationId,
  destinationName,
  startDate,
  endDate,
  rooms,
  setRooms,
  guests,
  selectedHotel,
  setSelectedHotel,
  selectedRoom,
  setSelectedRoom,
  isMandatory = true,
  catalogSource = 'supabase',
}) {
  const [category, setCategory] = useState('All');
  const [maxNightly, setMaxNightly] = useState(12000);

  const nights = nightsBetween(startDate, endDate);

  // Strictly match hotels belonging to the selected destination (enforced by backend RPC)
  const destinationHotels = useMemo(
    () => hotels.filter((h) => h.destination_id === destinationId),
    [hotels, destinationId]
  );
  const pool = destinationHotels;

  const filtered = useMemo(() => {
    return pool.filter((h) => {
      if (category !== 'All' && h.category !== category) return false;
      const lowest = Math.min(
        ...(h.rooms || []).map((r) => Number(r.estimated_price_per_night) || 0),
        Infinity
      );
      if (Number.isFinite(lowest) && lowest > maxNightly) return false;
      return true;
    });
  }, [pool, category, maxNightly]);

  const handleChooseRoom = (hotel, room) => {
    setSelectedHotel(hotel);
    setSelectedRoom(room);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {isMandatory && (
              <span className="rounded-full bg-[#0B2E33] text-white px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
                Mandatory Step
              </span>
            )}
            <span className="rounded-full bg-[#EEF3EF] text-[#134E4A] px-3 py-0.5 text-[11px] font-semibold">
              Admin-confirmed availability
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#0B2E33]">
            Select your stay in {destinationName || 'the Himalayas'}
          </h2>
          <p className="text-sm text-[#55615E] mt-1">
            {nights} {nights === 1 ? 'night' : 'nights'} ({startDate} → {endDate}) · {guests}{' '}
            {guests === 1 ? 'guest' : 'guests'}
          </p>
        </div>

        {/* Rooms control */}
        <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 flex items-center gap-3">
          <span className="text-xs font-semibold text-[#151A18]">Rooms</span>
          <button
            type="button"
            aria-label="Decrease rooms"
            onClick={() => setRooms((r) => Math.max(1, r - 1))}
            className="w-7 h-7 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
          >
            −
          </button>
          <span className="text-sm font-bold w-5 text-center">{rooms}</span>
          <button
            type="button"
            aria-label="Increase rooms"
            onClick={() => setRooms((r) => Math.min(20, r + 1))}
            className="w-7 h-7 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      {(catalogSource === 'sample_fallback' || destinationHotels.length === 0) && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p>
            {catalogSource === 'sample_fallback'
              ? 'Showing sample demonstration hotels. Real-time inventory is confirmed by our team before any booking is finalized.'
              : `No active hotels are currently listed for ${destinationName}. Please pick another destination or contact our team for a custom stay.`}
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E4E6E1]">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {HOTEL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-[#0B2E33] text-white'
                  : 'bg-white border border-[#E4E6E1] text-[#55615E] hover:border-[#42AF90]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#55615E] shrink-0">
          <span>
            Max / night: <strong className="text-[#0B2E33]">{formatINR(maxNightly)}</strong>
          </span>
          <input
            type="range"
            min={2000}
            max={12000}
            step={500}
            value={maxNightly}
            onChange={(e) => setMaxNightly(Number(e.target.value))}
            className="w-28 accent-[#42AF90]"
          />
        </label>
      </div>

      {/* Hotel Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] p-8 text-center">
          <Building2 className="w-8 h-8 text-[#42AF90] mx-auto mb-2" strokeWidth={1.5} />
          <p className="font-semibold text-[#0B2E33]">No stays match those filters</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setMaxNightly(12000);
            }}
            className="mt-3 text-xs font-semibold text-[#134E4A] underline cursor-pointer"
          >
            Reset hotel filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((hotel) => {
            const isHotelSelected = selectedHotel?.id === hotel.id;
            return (
              <div
                key={hotel.id}
                className={`rounded-3xl border overflow-hidden transition-all ${
                  isHotelSelected
                    ? 'border-[#42AF90] bg-[#EEF3EF]/45 ring-2 ring-[#42AF90]/20'
                    : 'border-[#E4E6E1] bg-white'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-4 aspect-[4/3] md:aspect-auto md:min-h-[220px] bg-[#EEF3EF] relative">
                    <img
                      src={hotel.images?.[0] || '/images/manali.webp'}
                      alt={hotel.name}
                      width={480}
                      height={360}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B2E33]">
                      {hotel.category}
                    </span>
                    {hotel.is_sample && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-[#0B2E33]/80 text-white px-2.5 py-0.5 text-[10px] font-medium">
                        Sample Data
                      </span>
                    )}
                  </div>

                  <div className="md:col-span-8 p-5 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#0B2E33]">{hotel.name}</h3>
                      <p className="text-xs text-[#55615E] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
                        {hotel.address}
                      </p>
                      <p className="text-sm text-[#55615E] mt-2">{hotel.description}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {(hotel.amenities || []).map((am) => (
                          <span
                            key={am}
                            className="rounded-full bg-[#FAF9F5] border border-[#E4E6E1] px-2.5 py-0.5 text-[11px] text-[#55615E]"
                          >
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Room Options */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#55615E]">
                        Choose Room Type
                      </p>
                      {(hotel.rooms || []).map((room) => {
                        const isChosen =
                          isHotelSelected && selectedRoom?.id === room.id;
                        const totalEstimate =
                          Number(room.estimated_price_per_night) * rooms * nights;
                        const capacityTotal = (Number(room.max_occupancy) || 0) * rooms;
                        const exceedsCapacity = guests > capacityTotal;
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => handleChooseRoom(hotel, room)}
                            className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                              isChosen
                                ? exceedsCapacity
                                  ? 'border-amber-400 bg-amber-50/70'
                                  : 'border-[#42AF90] bg-white shadow-xs'
                                : 'border-[#E4E6E1] bg-[#FAF9F5]/70 hover:border-[#42AF90]/70'
                            }`}
                          >
                            <div>
                              <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-[#0B2E33]">
                                {isChosen && (
                                  <Check className="w-4 h-4 text-[#42AF90]" strokeWidth={3} />
                                )}
                                {room.room_name}
                              </span>
                              <span className="block text-[11px] text-[#55615E] mt-0.5 inline-flex items-center gap-1 sm:ml-2">
                                <Users className="w-3 h-3" /> Max {room.max_occupancy} guests/room
                              </span>
                              {exceedsCapacity && (
                                <span className="block text-[11px] text-amber-800 font-medium mt-0.5">
                                  Needs more rooms: {rooms} × {room.max_occupancy} = {capacityTotal} max ({guests} guests selected)
                                </span>
                              )}
                            </div>
                            <div className="sm:text-right shrink-0">
                              <span className="block text-sm font-bold text-[#0B2E33]">
                                {formatINR(room.estimated_price_per_night)}{' '}
                                <span className="text-[11px] font-normal text-[#55615E]">
                                  / night
                                </span>
                              </span>
                              <span className="text-[11px] text-[#134E4A] font-medium">
                                Est. {formatINR(totalEstimate)} ({rooms}R × {nights}N)
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-[#55615E] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#42AF90] shrink-0" />
                      {hotel.cancellation_policy}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

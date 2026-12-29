import React from 'react';
import { Car, Info } from 'lucide-react';
import { VEHICLE_OPTIONS } from '../../data/customTripCatalog.js';
import { formatINR } from '../../utils/format.js';

export function estimateTransportCost(transport) {
  if (!transport?.included) return 0;
  const vehicle = VEHICLE_OPTIONS.find((v) => v.id === transport.vehicle_type);
  if (!vehicle) return 0;
  let total =
    transport.trip_type === 'round_trip'
      ? vehicle.baseEstimate * 2
      : vehicle.baseEstimate;
  if (transport.pickup_option === 'home_pickup') total += 500;
  return total;
}

export default function TransportStep({
  transport,
  setTransport,
  destinationName,
  isOptional = true,
  totalGuests = 2,
}) {
  const update = (patch) => setTransport((prev) => ({ ...prev, ...patch }));
  const estimate = estimateTransportCost(transport);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider mb-1.5 ${
              isOptional ? 'bg-[#EEF3EF] text-[#134E4A]' : 'bg-[#0B2E33] text-white'
            }`}
          >
            {isOptional ? 'Optional Add-On' : 'Standalone Service'}
          </span>
          <h2 className="text-2xl font-bold text-[#0B2E33]">Transportation</h2>
          <p className="text-sm text-[#55615E] mt-1">
            Choose one-way or round-trip travel with home pickup or a designated hub.
          </p>
        </div>

        {isOptional && (
          <label className="inline-flex items-center gap-2.5 rounded-full border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2 text-sm font-semibold text-[#0B2E33] cursor-pointer">
            <input
              type="checkbox"
              checked={transport.included}
              onChange={(e) => update({ included: e.target.checked })}
              className="accent-[#42AF90] w-4 h-4"
            />
            Add Transportation
          </label>
        )}
      </div>

      {!transport.included && isOptional ? (
        <div className="rounded-3xl border border-dashed border-[#E4E6E1] bg-[#FAF9F5] p-8 text-center space-y-2">
          <Car className="w-8 h-8 text-[#42AF90] mx-auto" strokeWidth={1.5} />
          <p className="font-semibold text-[#0B2E33]">No transportation added</p>
          <p className="text-xs text-[#55615E] max-w-sm mx-auto">
            Skip this step if you’re arranging your own travel, or toggle “Add Transportation” above
            to include a cab, SUV, Tempo Traveller, or bus.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Trip Type & Pickup Option */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-[#151A18] mb-2">Trip Type</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'one_way', label: 'One-Way' },
                  { id: 'round_trip', label: 'Round-Trip' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      update({
                        trip_type: opt.id,
                        return_destination:
                          opt.id === 'round_trip' && !transport.return_destination
                            ? transport.pickup_location || transport.pickup_city
                            : transport.return_destination,
                      })
                    }
                    className={`py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                      transport.trip_type === opt.id
                        ? 'border-[#42AF90] bg-[#0B2E33] text-white'
                        : 'border-[#E4E6E1] bg-white text-[#55615E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#151A18] mb-2">Pickup Option</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'designated_point', label: 'Pickup Hub' },
                  { id: 'home_pickup', label: 'Home Pickup' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update({ pickup_option: opt.id })}
                    className={`py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                      transport.pickup_option === opt.id
                        ? 'border-[#42AF90] bg-[#EEF3EF] text-[#0B2E33]'
                        : 'border-[#E4E6E1] bg-white text-[#55615E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {transport.pickup_option === 'home_pickup' && (
            <div className="flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Home pickup availability depends on local provider coverage for your address and
                will be confirmed by our team before finalizing.
              </span>
            </div>
          )}

          {/* Vehicle Categories */}
          <div>
            <p className="text-xs font-semibold text-[#151A18] mb-2">Vehicle Category</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {VEHICLE_OPTIONS.map((v) => {
                const active = transport.vehicle_type === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => update({ vehicle_type: v.id })}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#42AF90] bg-[#EEF3EF] ring-2 ring-[#42AF90]/20'
                        : 'border-[#E4E6E1] bg-white hover:border-[#42AF90]/60'
                    }`}
                  >
                    <p className="font-bold text-sm text-[#0B2E33]">{v.label}</p>
                    <p className="text-[11px] text-[#55615E] mt-0.5">{v.seats}</p>
                    <p className="text-xs font-semibold text-[#134E4A] mt-2">
                      Est. {formatINR(v.baseEstimate)}/way
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pickup & Departure Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tr-city" className="block text-xs font-semibold mb-1.5">
                Pickup City *
              </label>
              <input
                id="tr-city"
                value={transport.pickup_city}
                onChange={(e) => update({ pickup_city: e.target.value })}
                placeholder="e.g. Delhi / Chandigarh"
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
            <div>
              <label htmlFor="tr-loc" className="block text-xs font-semibold mb-1.5">
                {transport.pickup_option === 'home_pickup'
                  ? 'Home Pickup Address / Landmark *'
                  : 'Designated Pickup Point *'}
              </label>
              <input
                id="tr-loc"
                value={transport.pickup_location}
                onChange={(e) => {
                  const val = e.target.value;
                  update({
                    pickup_location: val,
                    ...(transport.trip_type === 'round_trip' &&
                    (!transport.return_destination ||
                      transport.return_destination === transport.pickup_location)
                      ? { return_destination: val }
                      : {}),
                  });
                }}
                placeholder={
                  transport.pickup_option === 'home_pickup'
                    ? 'Sector / area / street (kept private)'
                    : 'e.g. ISBT Kashmiri Gate / Airport T3'
                }
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
            <div>
              <label htmlFor="tr-dest" className="block text-xs font-semibold mb-1.5">
                Destination *
              </label>
              <input
                id="tr-dest"
                value={transport.destination || destinationName || ''}
                onChange={(e) => update({ destination: e.target.value })}
                placeholder="e.g. Manali"
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
            <div>
              <label htmlFor="tr-pax" className="block text-xs font-semibold mb-1.5">
                Passengers
              </label>
              <input
                id="tr-pax"
                type="number"
                min={1}
                max={50}
                value={transport.passengers || totalGuests}
                onChange={(e) => update({ passengers: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
            <div>
              <label htmlFor="tr-dep-date" className="block text-xs font-semibold mb-1.5">
                Departure Date *
              </label>
              <input
                id="tr-dep-date"
                type="date"
                value={transport.departure_date}
                onChange={(e) => update({ departure_date: e.target.value })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
            <div>
              <label htmlFor="tr-dep-time" className="block text-xs font-semibold mb-1.5">
                Preferred Departure Time
              </label>
              <input
                id="tr-dep-time"
                type="time"
                value={transport.departure_time}
                onChange={(e) => update({ departure_time: e.target.value })}
                className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              />
            </div>
          </div>

          {/* Round-trip return fields */}
          {transport.trip_type === 'round_trip' && (
            <div className="rounded-2xl bg-[#EEF3EF]/60 border border-[#E4E6E1] p-4 sm:p-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#134E4A]">
                Return Journey Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tr-ret-date" className="block text-xs font-semibold mb-1.5">
                    Return Date *
                  </label>
                  <input
                    id="tr-ret-date"
                    type="date"
                    value={transport.return_date}
                    onChange={(e) => update({ return_date: e.target.value })}
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-ret-time" className="block text-xs font-semibold mb-1.5">
                    Preferred Return Time
                  </label>
                  <input
                    id="tr-ret-time"
                    type="time"
                    value={transport.return_time}
                    onChange={(e) => update({ return_time: e.target.value })}
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-ret-pickup" className="block text-xs font-semibold mb-1.5">
                    Return Pickup Location *
                  </label>
                  <input
                    id="tr-ret-pickup"
                    value={transport.return_pickup_location || transport.destination || destinationName || ''}
                    onChange={(e) => update({ return_pickup_location: e.target.value })}
                    placeholder="e.g. Hotel Lobby / Mall Road"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-ret-dest" className="block text-xs font-semibold mb-1.5">
                    Return Destination *
                  </label>
                  <input
                    id="tr-ret-dest"
                    value={transport.return_destination}
                    onChange={(e) => update({ return_destination: e.target.value })}
                    placeholder="Defaults to original pickup location"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="tr-notes" className="block text-xs font-semibold mb-1.5">
              Special Transport Requests (optional)
            </label>
            <input
              id="tr-notes"
              value={transport.special_requests}
              onChange={(e) => update({ special_requests: e.target.value })}
              placeholder="Extra luggage carrier, child seat, elderly-friendly stops..."
              className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
            />
          </div>

          <div className="rounded-2xl bg-white border border-[#E4E6E1] px-4 py-3 flex items-center justify-between text-sm">
            <span className="text-[#55615E]">Estimated transport quote (provider to confirm)</span>
            <strong className="text-[#0B2E33] text-base">{formatINR(estimate)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

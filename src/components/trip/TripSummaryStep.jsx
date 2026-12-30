import React from 'react';
import { Building2, Car, Compass, Info, MapPin } from 'lucide-react';
import { formatINR } from '../../utils/format.js';
import { nightsBetween } from './HotelStep.jsx';
import { estimateTransportCost } from './TransportStep.jsx';
import { guideDaysBetween } from './GuideStep.jsx';

export default function TripSummaryStep({
  bookingType,
  destination,
  startDate,
  endDate,
  adults,
  childrenCount,
  rooms,
  selectedHotel,
  selectedRoom,
  transport,
  guideSelection,
}) {
  const nights = nightsBetween(startDate, endDate);
  const includeHotel = bookingType === 'complete_trip' || bookingType === 'hotel_only';
  const includeTransport =
    bookingType === 'transport_only' || (bookingType === 'complete_trip' && transport.included);
  const includeGuide =
    bookingType === 'guide_only' || (bookingType === 'complete_trip' && guideSelection.included);

  const hotelEstimate =
    includeHotel && selectedRoom
      ? Number(selectedRoom.estimated_price_per_night) * rooms * nights
      : 0;
  const transportEstimate = includeTransport ? estimateTransportCost(transport) : 0;
  const guideDays = guideDaysBetween(guideSelection.start_date, guideSelection.end_date);
  const guideEstimate =
    includeGuide && guideSelection.guide
      ? Number(guideSelection.guide.estimated_daily_rate) * guideDays
      : 0;

  const estimatedTotal = hotelEstimate + transportEstimate + guideEstimate;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#0B2E33]">Review Your Custom Trip</h2>
        <p className="text-sm text-[#55615E] mt-1">
          Check every detail below before submitting your booking request for admin review.
        </p>
      </div>

      {/* Trip Overview */}
      <div className="rounded-2xl bg-[#FAF9F5] border border-[#E4E6E1] p-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#55615E]">Destination</p>
          <p className="font-bold text-[#0B2E33] inline-flex items-center gap-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
            {destination?.name}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#55615E]">Dates</p>
          <p className="font-semibold text-[#151A18] mt-0.5">
            {startDate} → {endDate}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#55615E]">Travelers</p>
          <p className="font-semibold text-[#151A18] mt-0.5">
            {adults} {adults === 1 ? 'Adult' : 'Adults'}
            {childrenCount > 0 ? `, ${childrenCount} Children` : ''}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#55615E]">Booking Type</p>
          <p className="font-semibold text-[#134E4A] mt-0.5 capitalize">
            {bookingType.replace('_', ' ')}
          </p>
        </div>
      </div>

      {/* Services Breakdown */}
      <div className="space-y-3">
        {/* Hotel */}
        <div className="rounded-2xl border border-[#E4E6E1] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Building2 className="w-5 h-5 text-[#42AF90] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-[#0B2E33]">
                Accommodation{' '}
                {includeHotel && (
                  <span className="ml-1 text-[10px] uppercase bg-[#0B2E33] text-white px-2 py-0.5 rounded-full">
                    Included
                  </span>
                )}
              </p>
              {includeHotel && selectedHotel && selectedRoom ? (
                <p className="text-xs text-[#55615E] mt-0.5">
                  {selectedHotel.name} · {selectedRoom.room_name} · {rooms}{' '}
                  {rooms === 1 ? 'room' : 'rooms'} × {nights} {nights === 1 ? 'night' : 'nights'}
                </p>
              ) : (
                <p className="text-xs text-[#55615E] mt-0.5">Not included</p>
              )}
            </div>
          </div>
          <span className="font-bold text-[#0B2E33] text-sm shrink-0">
            {includeHotel ? `Est. ${formatINR(hotelEstimate)}` : '—'}
          </span>
        </div>

        {/* Transportation */}
        <div className="rounded-2xl border border-[#E4E6E1] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Car className="w-5 h-5 text-[#42AF90] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-[#0B2E33]">Transportation</p>
              {includeTransport ? (
                <p className="text-xs text-[#55615E] mt-0.5">
                  {transport.trip_type === 'round_trip' ? 'Round-trip' : 'One-way'} ·{' '}
                  {transport.vehicle_type} · Pickup: {transport.pickup_location || transport.pickup_city}
                  {transport.trip_type === 'round_trip' &&
                    ` → Return: ${transport.return_destination || transport.pickup_location}`}
                </p>
              ) : (
                <p className="text-xs text-[#55615E] mt-0.5">Not included</p>
              )}
            </div>
          </div>
          <span className="font-bold text-[#0B2E33] text-sm shrink-0">
            {includeTransport ? `Est. ${formatINR(transportEstimate)}` : '—'}
          </span>
        </div>

        {/* Tour Guide */}
        <div className="rounded-2xl border border-[#E4E6E1] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Compass className="w-5 h-5 text-[#42AF90] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold text-[#0B2E33]">Local Tour Guide</p>
              {includeGuide && guideSelection.guide ? (
                <p className="text-xs text-[#55615E] mt-0.5">
                  {guideSelection.guide.name} · {guideSelection.guide.specialization} · {guideDays}{' '}
                  {guideDays === 1 ? 'day' : 'days'} ({guideSelection.guide_language || 'Hindi'})
                </p>
              ) : (
                <p className="text-xs text-[#55615E] mt-0.5">Not included</p>
              )}
            </div>
          </div>
          <span className="font-bold text-[#0B2E33] text-sm shrink-0">
            {includeGuide ? `Est. ${formatINR(guideEstimate)}` : '—'}
          </span>
        </div>
      </div>

      {/* Price Summary */}
      <div className="rounded-2xl bg-[#0B2E33] text-white p-5 sm:p-6 space-y-2.5 text-sm">
        <div className="flex justify-between text-white/80">
          <span>Trip planning fee</span>
          <span>₹0 (No upfront charge)</span>
        </div>
        {includeHotel && (
          <div className="flex justify-between text-white/80">
            <span>Hotel estimate</span>
            <span>{formatINR(hotelEstimate)}</span>
          </div>
        )}
        {includeTransport && (
          <div className="flex justify-between text-white/80">
            <span>Transportation estimate</span>
            <span>{formatINR(transportEstimate)}</span>
          </div>
        )}
        {includeGuide && (
          <div className="flex justify-between text-white/80">
            <span>Tour guide estimate</span>
            <span>{formatINR(guideEstimate)}</span>
          </div>
        )}
        <div className="flex justify-between text-white/75 text-xs pt-1">
          <span>Applicable taxes &amp; fees</span>
          <span>Confirmed on final quote</span>
        </div>
        <div className="flex justify-between items-baseline pt-3 border-t border-white/15">
          <span className="font-semibold">Estimated Total (Not Final Charge)</span>
          <span className="text-2xl font-bold text-[#5FD3B1]">{formatINR(estimatedTotal)}</span>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-[#EEF3EF] border border-[#42AF90]/25 px-4 py-3 text-xs text-[#134E4A]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#42AF90]" />
        <p>
          Submitting creates a <strong>Pending booking request</strong>. No payment is charged now.
          Our team reviews hotel, transport, and guide availability and sends a confirmed quote
          before any payment is requested.
        </p>
      </div>
    </div>
  );
}

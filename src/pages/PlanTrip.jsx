import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import HotelStep, { nightsBetween } from '../components/trip/HotelStep.jsx';
import TransportStep, { estimateTransportCost } from '../components/trip/TransportStep.jsx';
import GuideStep, { guideDaysBetween } from '../components/trip/GuideStep.jsx';
import TripSummaryStep from '../components/trip/TripSummaryStep.jsx';
import { BOOKING_TYPES } from '../data/customTripCatalog.js';
import { loadTripCatalog, submitCustomTripRequest } from '../lib/tripApi.js';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/format.js';

function addDaysISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const DRAFT_KEY = 'shikhar_custom_trip_draft_v1';
const VALID_BOOKING_TYPES = new Set([
  'complete_trip',
  'hotel_only',
  'transport_only',
  'guide_only',
]);

function getStepsForMode(bookingType) {
  if (bookingType === 'hotel_only') {
    return [
      { id: 'destination', label: 'Destination' },
      { id: 'details', label: 'Dates & Guests' },
      { id: 'hotel', label: 'Select Hotel' },
      { id: 'review', label: 'Review' },
    ];
  }
  if (bookingType === 'transport_only') {
    return [
      { id: 'destination', label: 'Destination' },
      { id: 'details', label: 'Travelers' },
      { id: 'transport', label: 'Transport' },
      { id: 'review', label: 'Review' },
    ];
  }
  if (bookingType === 'guide_only') {
    return [
      { id: 'destination', label: 'Destination' },
      { id: 'details', label: 'Dates & Group' },
      { id: 'guide', label: 'Tour Guide' },
      { id: 'review', label: 'Review' },
    ];
  }
  return [
    { id: 'destination', label: 'Destination' },
    { id: 'details', label: 'Dates & Guests' },
    { id: 'hotel', label: 'Hotel *' },
    { id: 'transport', label: 'Transport' },
    { id: 'guide', label: 'Tour Guide' },
    { id: 'review', label: 'Review' },
    { id: 'confirm', label: 'Submit' },
  ];
}

export default function PlanTrip() {
  const { user, openAuthModal, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTypeParam = searchParams.get('type');
  const validUrlType = VALID_BOOKING_TYPES.has(urlTypeParam) ? urlTypeParam : null;

  const [catalog, setCatalog] = useState({
    destinations: [],
    hotels: [],
    guides: [],
    source: 'loading',
  });

  // Restore saved draft (so signing in via OTP never loses customer selections)
  const initialDraft = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const initialBookingType = validUrlType || initialDraft?.bookingType || 'complete_trip';
  const urlChangedDraftType = Boolean(
    validUrlType && initialDraft?.bookingType && validUrlType !== initialDraft.bookingType
  );

  const [bookingType, setBookingType] = useState(initialBookingType);
  const [stepIdx, setStepIdx] = useState(urlChangedDraftType ? 0 : (initialDraft?.stepIdx || 0));
  const [destinationId, setDestinationId] = useState(initialDraft?.destinationId || 'manali');
  const [startDate, setStartDate] = useState(initialDraft?.startDate || addDaysISO(10));
  const [endDate, setEndDate] = useState(initialDraft?.endDate || addDaysISO(14));
  const [adults, setAdults] = useState(initialDraft?.adults || 2);
  const [childrenCount, setChildrenCount] = useState(initialDraft?.childrenCount || 0);
  const [rooms, setRooms] = useState(initialDraft?.rooms || 1);
  const [travelPreferences, setTravelPreferences] = useState(
    initialDraft?.travelPreferences || ''
  );
  const [specialRequirements, setSpecialRequirements] = useState(
    initialDraft?.specialRequirements || ''
  );

  const [selectedHotel, setSelectedHotel] = useState(initialDraft?.selectedHotel || null);
  const [selectedRoom, setSelectedRoom] = useState(initialDraft?.selectedRoom || null);

  const [transport, setTransport] = useState(
    initialDraft?.transport || {
      included: false,
      trip_type: 'round_trip',
      pickup_option: 'designated_point',
      pickup_city: '',
      pickup_location: '',
      destination: '',
      departure_date: addDaysISO(10),
      departure_time: '08:00',
      return_date: addDaysISO(14),
      return_pickup_location: '',
      return_destination: '',
      return_time: '09:00',
      vehicle_type: 'SUV',
      passengers: 2,
      special_requests: '',
    }
  );

  const [guideSelection, setGuideSelection] = useState(
    initialDraft?.guideSelection || {
      included: false,
      guide: null,
      guide_language: 'Hindi',
      start_date: addDaysISO(11),
      end_date: addDaysISO(12),
      group_size: 2,
      preferred_activities: '',
      special_requirements: '',
    }
  );

  const [stepError, setStepError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;
    loadTripCatalog().then((res) => {
      if (active) setCatalog(res);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist draft in sessionStorage (no secrets or OTPs)
  useEffect(() => {
    if (confirmation) return;
    try {
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          bookingType,
          stepIdx,
          destinationId,
          startDate,
          endDate,
          adults,
          childrenCount,
          rooms,
          travelPreferences,
          specialRequirements,
          selectedHotel,
          selectedRoom,
          transport,
          guideSelection,
        })
      );
    } catch {}
  }, [
    bookingType,
    stepIdx,
    destinationId,
    startDate,
    endDate,
    adults,
    childrenCount,
    rooms,
    travelPreferences,
    specialRequirements,
    selectedHotel,
    selectedRoom,
    transport,
    guideSelection,
    confirmation,
  ]);

  const steps = getStepsForMode(bookingType);
  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];
  const activeDestination =
    catalog.destinations.find((d) => d.id === destinationId) || catalog.destinations[0];
  const totalGuests = adults + childrenCount;

  // Keep default dates synced cleanly when user changes trip dates
  useEffect(() => {
    setTransport((prev) => ({
      ...prev,
      departure_date: prev.departure_date || startDate,
      return_date: prev.return_date || endDate,
      destination: prev.destination || activeDestination?.name || '',
      passengers: prev.passengers || totalGuests,
    }));
    setGuideSelection((prev) => ({
      ...prev,
      start_date: prev.start_date || startDate,
      end_date: prev.end_date || endDate,
      group_size: prev.group_size || totalGuests,
    }));
  }, [startDate, endDate, activeDestination?.name, totalGuests]);

  // Respect ?type=... when navigating directly from the Unified Booking Hub
  useEffect(() => {
    if (!validUrlType) return;
    if (validUrlType === 'transport_only') {
      setTransport((prev) => (prev.included ? prev : { ...prev, included: true }));
    }
    if (validUrlType === 'guide_only') {
      setGuideSelection((prev) => (prev.included ? prev : { ...prev, included: true }));
    }
    if (validUrlType !== bookingType) {
      setBookingType(validUrlType);
      setStepIdx(0);
      setStepError('');
      setConfirmation(null);
    }
  }, [validUrlType]);

  const changeBookingType = (nextType) => {
    setBookingType(nextType);
    setStepIdx(0);
    setStepError('');
    setConfirmation(null);
    setSearchParams({ type: nextType }, { replace: true });
    if (nextType === 'transport_only') {
      setTransport((prev) => ({ ...prev, included: true }));
    }
    if (nextType === 'guide_only') {
      setGuideSelection((prev) => ({ ...prev, included: true }));
    }
  };

  const todayISO = addDaysISO(0);

  const validateCurrentStep = () => {
    setStepError('');
    if (currentStep.id === 'destination') {
      if (!destinationId) {
        setStepError('Please select a destination.');
        return false;
      }
      return true;
    }

    if (currentStep.id === 'details') {
      if (!startDate || startDate < todayISO) {
        setStepError('Start date cannot be in the past.');
        return false;
      }
      if (!endDate || (bookingType === 'transport_only' ? endDate < startDate : endDate <= startDate)) {
        setStepError(
          bookingType === 'transport_only'
            ? 'End date cannot be before start date.'
            : 'End date must be after start date.'
        );
        return false;
      }
      if (adults < 1) {
        setStepError('At least 1 adult traveler is required.');
        return false;
      }
      if ((bookingType === 'complete_trip' || bookingType === 'hotel_only') && rooms < 1) {
        setStepError('Number of rooms must be at least 1.');
        return false;
      }
      return true;
    }

    if (currentStep.id === 'hotel') {
      if (!selectedHotel || !selectedRoom) {
        setStepError(
          'Hotel selection is mandatory for complete trip packages and hotel bookings. Please choose a hotel and room type.'
        );
        return false;
      }
      if (selectedHotel.destination_id !== destinationId) {
        setStepError('Please select a hotel located in your chosen destination.');
        return false;
      }
      const capacity = (Number(selectedRoom.max_occupancy) || 0) * rooms;
      if (totalGuests > capacity) {
        setStepError(
          `Selected room quantity (${rooms} × max ${selectedRoom.max_occupancy} guests) cannot accommodate ${totalGuests} travelers. Please increase rooms or pick a larger room.`
        );
        return false;
      }
      return true;
    }

    if (currentStep.id === 'transport') {
      const mustValidate = bookingType === 'transport_only' || transport.included;
      if (!mustValidate) return true;
      if (!transport.pickup_city?.trim() || !transport.pickup_location?.trim()) {
        setStepError('Please enter both your pickup city and pickup location.');
        return false;
      }
      if (!transport.departure_date || transport.departure_date < todayISO) {
        setStepError('Departure date cannot be in the past.');
        return false;
      }
      if (transport.trip_type === 'round_trip') {
        if (!transport.return_date || transport.return_date < transport.departure_date) {
          setStepError('Round-trip return date must be on or after the departure date.');
          return false;
        }
        const effectiveRetPickup =
          transport.return_pickup_location?.trim() ||
          transport.destination?.trim() ||
          activeDestination?.name?.trim();
        if (!effectiveRetPickup) {
          setStepError('Please enter a return pickup location for your round trip.');
          return false;
        }
        if (!transport.return_destination?.trim()) {
          setStepError('Please enter a return destination for your round trip.');
          return false;
        }
      }
      return true;
    }

    if (currentStep.id === 'guide') {
      const mustValidate = bookingType === 'guide_only' || guideSelection.included;
      if (!mustValidate) return true;
      if (!guideSelection.guide) {
        setStepError('Please select a tour guide profile, or turn off Add Tour Guide.');
        return false;
      }
      if (guideSelection.guide.destination_id !== destinationId) {
        setStepError('Please select a tour guide serving your chosen destination.');
        return false;
      }
      if (!guideSelection.start_date || guideSelection.start_date < todayISO) {
        setStepError('Tour guide start date cannot be in the past.');
        return false;
      }
      if (guideSelection.end_date < guideSelection.start_date) {
        setStepError('Guide end date cannot be before start date.');
        return false;
      }
      if (
        bookingType === 'complete_trip' &&
        (guideSelection.start_date < startDate || guideSelection.end_date > endDate)
      ) {
        setStepError('Tour guide dates must fall within your selected trip dates.');
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStepError('');
    setStepIdx((i) => Math.max(0, i - 1));
  };

  const handleSubmitBooking = async () => {
    setStepError('');

    // Re-validate mandatory rules before calling backend RPC
    if (bookingType === 'complete_trip' || bookingType === 'hotel_only') {
      if (!selectedHotel || !selectedRoom) {
        setStepError('A hotel and room type must be selected before submitting.');
        return;
      }
      if (selectedHotel.destination_id !== destinationId) {
        setStepError('Selected hotel does not match your chosen destination.');
        return;
      }
      const capacity = (Number(selectedRoom.max_occupancy) || 0) * rooms;
      if (totalGuests > capacity) {
        setStepError(
          `Selected room quantity (${rooms} × max ${selectedRoom.max_occupancy} guests) cannot accommodate ${totalGuests} travelers.`
        );
        return;
      }
    }

    if (!user) {
      openAuthModal(`/plan?type=${bookingType}`);
      showToast('Please sign in with OTP to submit and track your booking request.', 'info');
      return;
    }

    const includeHotel = bookingType === 'complete_trip' || bookingType === 'hotel_only';
    const includeTransport =
      bookingType === 'transport_only' || (bookingType === 'complete_trip' && transport.included);
    const includeGuide =
      bookingType === 'guide_only' || (bookingType === 'complete_trip' && guideSelection.included);

    setSubmitting(true);
    try {
      const result = await submitCustomTripRequest({
        p_booking_type: bookingType,
        p_destination_id: destinationId,
        p_start_date: startDate,
        p_end_date: endDate,
        p_adults: adults,
        p_children: childrenCount,
        p_travel_preferences: travelPreferences || null,
        p_special_requirements: specialRequirements || null,
        p_hotel: includeHotel
          ? {
              hotel_id: selectedHotel.id,
              room_type_id: selectedRoom.id,
              check_in: startDate,
              check_out: endDate,
              rooms,
            }
          : null,
        p_transport: includeTransport
          ? {
              trip_type: transport.trip_type,
              pickup_option: transport.pickup_option,
              pickup_city: transport.pickup_city,
              pickup_location: transport.pickup_location,
              destination: transport.destination || activeDestination?.name || destinationId,
              departure_date: transport.departure_date,
              departure_time: transport.departure_time,
              return_date: transport.trip_type === 'round_trip' ? transport.return_date : null,
              return_pickup_location:
                transport.trip_type === 'round_trip'
                  ? transport.return_pickup_location ||
                    transport.destination ||
                    activeDestination?.name
                  : null,
              return_destination:
                transport.trip_type === 'round_trip'
                  ? transport.return_destination || transport.pickup_location
                  : null,
              return_time: transport.trip_type === 'round_trip' ? transport.return_time : null,
              vehicle_type: transport.vehicle_type,
              passengers: transport.passengers || totalGuests,
              special_requests: transport.special_requests || null,
            }
          : null,
        p_guide: includeGuide
          ? {
              guide_id: guideSelection.guide.id,
              guide_language: guideSelection.guide_language || 'Hindi',
              preferred_activities: guideSelection.preferred_activities || null,
              start_date: guideSelection.start_date,
              end_date: guideSelection.end_date,
              group_size: guideSelection.group_size || totalGuests,
              special_requirements: guideSelection.special_requirements || null,
            }
          : null,
      });

      setConfirmation(result);
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {}
      showToast(`Request ${result.booking_reference} submitted!`);
    } catch (err) {
      setStepError(err?.message || 'Could not submit booking request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Live running estimate for sidebar/footer indicator
  const liveEstimate = useMemo(() => {
    const nights = nightsBetween(startDate, endDate);
    let total = 0;
    if ((bookingType === 'complete_trip' || bookingType === 'hotel_only') && selectedRoom) {
      total += Number(selectedRoom.estimated_price_per_night) * rooms * nights;
    }
    if (bookingType === 'transport_only' || (bookingType === 'complete_trip' && transport.included)) {
      total += estimateTransportCost({ ...transport, included: true });
    }
    if (
      (bookingType === 'guide_only' || (bookingType === 'complete_trip' && guideSelection.included)) &&
      guideSelection.guide
    ) {
      total +=
        Number(guideSelection.guide.estimated_daily_rate) *
        guideDaysBetween(guideSelection.start_date, guideSelection.end_date);
    }
    return total;
  }, [bookingType, startDate, endDate, selectedRoom, rooms, transport, guideSelection]);

  const isSubmitStep =
    currentStep.id === 'confirm' ||
    (bookingType !== 'complete_trip' && currentStep.id === 'review');

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <Seo
        title="Customize & Book Your Himalayan Trip"
        description="Build your custom Himachal Pradesh or Uttarakhand trip with mandatory verified stay, optional transportation (one-way or round-trip), and local tour guides."
        path="/plan"
      />

      {/* Header */}
      <div className="mb-4 flex justify-center sm:justify-start">
        <Link
          to="/book"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#55615E] hover:text-[#0B2E33] transition-colors"
        >
          <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          All Booking Options
        </Link>
      </div>
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3EF] text-[#134E4A] px-3.5 py-1 text-xs font-semibold">
          <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-[#42AF90]" />
          Trip Customizer &amp; Booking Request
        </span>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#0B2E33] mt-3">
          Build your <span className="italic">Himalayan journey</span>
        </h1>
        <p className="text-[#55615E] mt-2 text-sm sm:text-base">
          Book a complete trip with mandatory stay, or request standalone hotel, transportation, or
          guide services.
        </p>
      </div>

      {/* Mode Switcher */}
      {!confirmation && (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {BOOKING_TYPES.map((bt) => {
            const active = bookingType === bt.id;
            const Icon =
              bt.id === 'hotel_only'
                ? Building2
                : bt.id === 'transport_only'
                  ? Car
                  : bt.id === 'guide_only'
                    ? Compass
                    : MapPin;
            return (
              <button
                key={bt.id}
                type="button"
                onClick={() => changeBookingType(bt.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#42AF90] bg-[#0B2E33] text-white shadow-sm'
                    : 'border-[#E4E6E1] bg-white text-[#151A18] hover:border-[#42AF90]'
                }`}
              >
                <p className="text-sm font-bold flex items-center gap-1.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#5FD3B1]' : 'text-[#42AF90]'}`} />
                  {bt.label}
                </p>
                <p className={`text-[11px] mt-1 ${active ? 'text-white/75' : 'text-[#55615E]'}`}>
                  {bt.short}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Confirmation Screen */}
      {confirmation ? (
        <div className="mt-8 bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-8 sm:p-12 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9 text-[#42AF90]" />
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0B2E33]">
            Booking request received!
          </h2>
          <p className="text-sm text-[#55615E] max-w-md mx-auto">
            Your request is pending review. Our team will confirm hotel and service availability
            before final confirmation.
          </p>
          <div className="inline-block rounded-2xl bg-[#FAF9F5] border border-[#E4E6E1] px-6 py-4 text-sm space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#55615E]">Booking Reference</p>
            <p className="font-mono text-xl font-bold text-[#0B2E33]">
              {confirmation.booking_reference}
            </p>
            <p className="text-xs text-[#55615E]">
              Estimated Total: <strong>{formatINR(confirmation.estimated_total)}</strong>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/journeys"
              className="rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold"
            >
              Track in My Trips
            </Link>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setStepIdx(0);
              }}
              className="rounded-full border border-[#E4E6E1] bg-white hover:bg-[#EEF3EF] px-6 py-3 text-sm font-semibold text-[#0B2E33] cursor-pointer"
            >
              Plan Another Trip
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Step Progress Bar */}
          <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" aria-label="Customization steps">
            {steps.map((s, idx) => {
              const active = idx === stepIdx;
              const done = idx < stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => idx <= stepIdx && setStepIdx(idx)}
                  disabled={idx > stepIdx}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#42AF90] text-white'
                      : done
                        ? 'bg-[#EEF3EF] text-[#134E4A] cursor-pointer'
                        : 'bg-white border border-[#E4E6E1] text-[#55615E]/70 cursor-not-allowed'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center text-[11px]">
                    {idx + 1}
                  </span>
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Main Wizard Card */}
          <div className="mt-6 bg-white rounded-3xl border border-[#E4E6E1] shadow-sm p-6 sm:p-9 space-y-6">
            {stepError && (
              <div
                role="alert"
                className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700"
              >
                {stepError}
              </div>
            )}

            {/* Step 1: Destination */}
            {currentStep.id === 'destination' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B2E33]">Choose your destination</h2>
                  <p className="text-sm text-[#55615E] mt-1">
                    {catalog.source === 'supabase'
                      ? 'Loaded directly from Shikhar’s destination database.'
                      : 'Showing sample destination catalog until Supabase migration is applied.'}
                  </p>
                </div>

                {catalog.source === 'loading' ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#55615E]">
                    <Loader2 className="w-5 h-5 animate-spin text-[#42AF90]" />
                    Loading destinations...
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catalog.destinations.map((dest) => {
                      const active = destinationId === dest.id;
                      return (
                        <button
                          key={dest.id}
                          type="button"
                          onClick={() => {
                            setDestinationId(dest.id);
                            setSelectedHotel(null);
                            setSelectedRoom(null);
                            setGuideSelection((prev) => ({ ...prev, guide: null }));
                            setTransport((prev) => ({ ...prev, destination: dest.name }));
                          }}
                          className={`group rounded-2xl border overflow-hidden text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#42AF90] ring-2 ring-[#42AF90]/25 bg-[#EEF3EF]/40'
                              : 'border-[#E4E6E1] bg-white hover:border-[#42AF90]/70'
                          }`}
                        >
                          <div className="aspect-[16/10] bg-[#EEF3EF] overflow-hidden relative">
                            <img
                              src={dest.image_url || '/images/manali.webp'}
                              alt={dest.name}
                              width={480}
                              height={300}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#0B2E33]">
                              {dest.state}
                            </span>
                          </div>
                          <div className="p-3.5">
                            <p className="font-bold text-sm text-[#0B2E33]">{dest.name}</p>
                            <p className="text-[11px] text-[#55615E] mt-0.5 line-clamp-2">
                              {dest.tagline}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Travel Details */}
            {currentStep.id === 'details' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B2E33]">Travel dates &amp; guests</h2>
                  <p className="text-sm text-[#55615E] mt-1">
                    Planning for <strong>{activeDestination?.name}</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pt-start" className="block text-xs font-semibold mb-1.5">
                      Start Date *
                    </label>
                    <input
                      id="pt-start"
                      type="date"
                      min={todayISO}
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (endDate <= e.target.value) {
                          const next = new Date(e.target.value + 'T00:00:00');
                          next.setDate(next.getDate() + 2);
                          setEndDate(next.toISOString().slice(0, 10));
                        }
                      }}
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pt-end" className="block text-xs font-semibold mb-1.5">
                      End Date *
                    </label>
                    <input
                      id="pt-end"
                      type="date"
                      min={startDate || todayISO}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#0B2E33]">Adults (12+)</p>
                      <p className="text-[11px] text-[#55615E]">Min 1 required</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.max(1, a - 1))}
                        className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-bold text-sm w-5 text-center">{adults}</span>
                      <button
                        type="button"
                        onClick={() => setAdults((a) => Math.min(30, a + 1))}
                        className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] p-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#0B2E33]">Children</p>
                      <p className="text-[11px] text-[#55615E]">Ages 0–11</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setChildrenCount((c) => Math.max(0, c - 1))}
                        className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                      >
                        −
                      </button>
                      <span className="font-bold text-sm w-5 text-center">{childrenCount}</span>
                      <button
                        type="button"
                        onClick={() => setChildrenCount((c) => Math.min(20, c + 1))}
                        className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {(bookingType === 'complete_trip' || bookingType === 'hotel_only') && (
                    <div className="rounded-2xl border border-[#E4E6E1] bg-[#FAF9F5] p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#0B2E33]">Rooms</p>
                        <p className="text-[11px] text-[#55615E]">Min 1 required</p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRooms((r) => Math.max(1, r - 1))}
                          className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="font-bold text-sm w-5 text-center">{rooms}</span>
                        <button
                          type="button"
                          onClick={() => setRooms((r) => Math.min(20, r + 1))}
                          className="w-8 h-8 rounded-full border border-[#E4E6E1] bg-white font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pt-pref" className="block text-xs font-semibold mb-1.5">
                      Travel Preferences (optional)
                    </label>
                    <input
                      id="pt-pref"
                      value={travelPreferences}
                      onChange={(e) => setTravelPreferences(e.target.value)}
                      placeholder="Honeymoon, relaxed pacing, scenic cafés..."
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="pt-req" className="block text-xs font-semibold mb-1.5">
                      Special Requirements (optional)
                    </label>
                    <input
                      id="pt-req"
                      value={specialRequirements}
                      onChange={(e) => setSpecialRequirements(e.target.value)}
                      placeholder="Senior-friendly access, vegetarian meals..."
                      className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Hotel (MANDATORY for complete_trip & hotel_only) */}
            {currentStep.id === 'hotel' && (
              <HotelStep
                hotels={catalog.hotels}
                destinationId={destinationId}
                destinationName={activeDestination?.name}
                startDate={startDate}
                endDate={endDate}
                rooms={rooms}
                setRooms={setRooms}
                guests={totalGuests}
                selectedHotel={selectedHotel}
                setSelectedHotel={setSelectedHotel}
                selectedRoom={selectedRoom}
                setSelectedRoom={setSelectedRoom}
                isMandatory
                catalogSource={catalog.source}
              />
            )}

            {/* Step 4: Transportation */}
            {currentStep.id === 'transport' && (
              <TransportStep
                transport={
                  bookingType === 'transport_only'
                    ? { ...transport, included: true }
                    : transport
                }
                setTransport={setTransport}
                destinationName={activeDestination?.name}
                isOptional={bookingType === 'complete_trip'}
                totalGuests={totalGuests}
              />
            )}

            {/* Step 5: Tour Guide */}
            {currentStep.id === 'guide' && (
              <GuideStep
                guides={catalog.guides}
                destinationId={destinationId}
                destinationName={activeDestination?.name}
                guideSelection={
                  bookingType === 'guide_only'
                    ? { ...guideSelection, included: true }
                    : guideSelection
                }
                setGuideSelection={setGuideSelection}
                isOptional={bookingType === 'complete_trip'}
                totalGuests={totalGuests}
              />
            )}

            {/* Step 6 / 7: Review & Submit */}
            {(currentStep.id === 'review' || currentStep.id === 'confirm') && (
              <div className="space-y-6">
                <TripSummaryStep
                  bookingType={bookingType}
                  destination={activeDestination}
                  startDate={startDate}
                  endDate={endDate}
                  adults={adults}
                  childrenCount={childrenCount}
                  rooms={rooms}
                  selectedHotel={selectedHotel}
                  selectedRoom={selectedRoom}
                  transport={
                    bookingType === 'transport_only'
                      ? { ...transport, included: true }
                      : transport
                  }
                  guideSelection={
                    bookingType === 'guide_only'
                      ? { ...guideSelection, included: true }
                      : guideSelection
                  }
                />

                {!user && (
                  <div className="rounded-2xl bg-[#EEF3EF] border border-[#42AF90]/35 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#134E4A]">
                    <span>
                      Sign in with Email or Mobile OTP to submit this booking request securely and
                      track its status. Your selections are automatically preserved.
                    </span>
                    <button
                      type="button"
                      onClick={() => openAuthModal(`/plan?type=${bookingType}`)}
                      className="rounded-full bg-[#0B2E33] text-white px-4 py-2 font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Sign In with OTP
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Footer Controls */}
            <div className="pt-6 border-t border-[#E4E6E1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center justify-between sm:justify-start gap-5">
                <button
                  type="button"
                  disabled={stepIdx === 0 || submitting}
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#55615E] disabled:opacity-30 hover:text-[#0B2E33] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <div className="text-xs text-[#55615E]">
                  Est. total:{' '}
                  <strong className="text-[#0B2E33] text-sm">{formatINR(liveEstimate)}</strong>
                </div>
              </div>

              {isSubmitStep ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitBooking}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white px-7 py-3.5 text-sm font-semibold cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-7 py-3 text-sm font-semibold cursor-pointer"
                >
                  {currentStep.id === 'review' ? 'Proceed to Submit' : 'Continue'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  Printer,
  ShieldCheck,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { PACKAGES } from '../data/packages.js';
import Seo from '../components/Seo.jsx';
import { useApp } from '../context/AppContext.jsx';
import {
  ADD_ONS,
  TIER_OPTIONS,
  calculatePrice,
  formatINR,
  formatShortDate,
  generateBookingId,
} from '../utils/format.js';

export default function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { wishlist, toggleWishlist, addBooking, showToast, user, openAuthModal } = useApp();

  React.useEffect(() => {
    if (!user) return;
    setGuestName((prev) => prev || user.name || '');
    setGuestEmail((prev) => prev || user.email || user.contactEmail || '');
    setGuestPhone((prev) => prev || user.phone || user.contactPhone || '');
  }, [user]);

  const pkg = PACKAGES.find((p) => p.id === id) || PACKAGES[0];
  const isSaved = wishlist.includes(pkg.id);

  const [activePhoto, setActivePhoto] = useState(0);
  const [openDay, setOpenDay] = useState(1);

  // Booking configuration
  const [batchDate, setBatchDate] = useState(pkg.nextBatches[0]?.date || '2027-02-01');
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [tierId, setTierId] = useState('standard');
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [paymentMode, setPaymentMode] = useState('token'); // token (20%) | full

  // Checkout modal state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [step, setStep] = useState('details'); // details | payment | confirmed
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || user?.contactEmail || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || user?.contactPhone || '');
  const [guestCity, setGuestCity] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const pricing = useMemo(
    () =>
      calculatePrice({
        basePrice: pkg.price,
        adults,
        kids,
        tierId,
        selectedAddOns,
        couponCode: appliedCoupon,
      }),
    [pkg.price, adults, kids, tierId, selectedAddOns, appliedCoupon]
  );

  const payableNow = paymentMode === 'token' ? pricing.tokenDeposit : pricing.total;

  const toggleAddOn = (addOnId) => {
    setSelectedAddOns((prev) =>
      prev.includes(addOnId) ? prev.filter((x) => x !== addOnId) : [...prev, addOnId]
    );
  };

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (['HIMALAYA10', 'FIRSTTRIP', 'GROUP5'].includes(code)) {
      setAppliedCoupon(code);
      showToast(`Coupon ${code} applied!`);
    } else {
      showToast('Try HIMALAYA10 or FIRSTTRIP', 'info');
    }
  };

  const openCheckout = () => {
    setStep('details');
    setCheckoutOpen(true);
  };

  const confirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');
    setSubmittingBooking(true);
    const bookingId = generateBookingId();
    const tierObj = TIER_OPTIONS.find((t) => t.id === tierId);
    const newBooking = {
      id: bookingId,
      packageId: pkg.id,
      packageTitle: pkg.title,
      image: pkg.image,
      state: pkg.state,
      durationLabel: pkg.durationLabel,
      departureDate: batchDate,
      adults,
      kids,
      tierId,
      tierLabel: tierObj?.label || 'Standard',
      selectedAddOns,
      couponCode: appliedCoupon || '',
      discountAmount: pricing.discount,
      gstAmount: pricing.gst,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      guestCity: guestCity.trim(),
      specialRequests: specialRequests.trim(),
      paymentMode,
      payMethod,
      totalAmount: pricing.total,
      paidAmount: payableNow,
      balanceDue: paymentMode === 'token' ? pricing.balanceDue : 0,
      status: paymentMode === 'token' ? 'Reserved' : 'Confirmed',
      createdAt: new Date().toISOString(),
    };
    try {
      await addBooking(newBooking);
      setConfirmedBooking(newBooking);
      setStep('confirmed');
    } catch (err) {
      setBookingError(err?.message || 'Could not save booking. Please try again.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-12 pb-28 lg:pb-16">
      <Seo
        title={pkg.title}
        description={`${pkg.subtitle}. ${pkg.durationLabel} starting from ${formatINR(pkg.price)} per person. Pickup: ${pkg.pickupHub}.`}
        path={`/packages/${pkg.id}`}
        image={pkg.image}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: pkg.title,
          description: pkg.subtitle,
          touristType: pkg.category,
          offers: {
            '@type': 'Offer',
            price: pkg.price,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
          },
        }}
      />
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#55615E] hover:text-[#0B2E33] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#134E4A] mb-2">
            <span className="rounded-full bg-[#EEF3EF] px-3 py-1 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#42AF90]" />
              {pkg.state}
            </span>
            <span className="rounded-full bg-[#EEF3EF] px-3 py-1 inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#42AF90]" />
              {pkg.durationLabel}
            </span>
            <span className="rounded-full bg-[#EEF3EF] px-3 py-1 inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {pkg.rating} ({pkg.reviewsCount} reviews)
            </span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#0B2E33]">
            {pkg.title}
          </h1>
          <p className="text-[#55615E] mt-2 text-base">{pkg.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(pkg.id)}
          className="self-start md:self-auto inline-flex items-center gap-2 rounded-full border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm font-medium hover:bg-[#EEF3EF] cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          {isSaved ? 'Saved' : 'Save trip'}
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column — Photos + Details */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-10">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] rounded-3xl overflow-hidden bg-[#EEF3EF]">
              <img
                src={pkg.gallery[activePhoto] || pkg.image}
                alt={`${pkg.title} — photo ${activePhoto + 1}`}
                width={960}
                height={720}
                decoding="sync"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar">
              {pkg.gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActivePhoto(i)}
                  aria-label={`View photo ${i + 1} of ${pkg.title}`}
                  className={`w-24 h-16 rounded-2xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activePhoto === i ? 'border-[#42AF90]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" width={96} height={64} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Highlights */}
          <section className="bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0B2E33] mb-4">Trip Highlights</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {pkg.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#151A18]">
                  <CheckCircle2 className="w-4 h-4 text-[#42AF90] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Day-by-Day Itinerary */}
          <section className="bg-white rounded-3xl border border-[#E4E6E1] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0B2E33] mb-4">Day-by-Day Itinerary</h2>
            <div className="divide-y divide-[#E4E6E1]">
              {pkg.itinerary.map((item) => {
                const isOpen = openDay === item.day;
                return (
                  <div key={item.day} className="py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenDay(isOpen ? 0 : item.day)}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#42AF90] bg-[#EEF3EF] px-2.5 py-1 rounded-full shrink-0">
                          Day {item.day}
                        </span>
                        <span className="font-semibold text-[#151A18] text-sm sm:text-base">
                          {item.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#55615E] transition-transform shrink-0 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm text-[#55615E] leading-relaxed pl-1 sm:pl-[74px]">
                        {item.desc}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Inclusions & Exclusions */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-[#E4E6E1] p-6">
              <h3 className="text-base font-bold text-[#0B2E33] mb-3">What’s Included</h3>
              <ul className="space-y-2.5 text-sm text-[#151A18]">
                {pkg.inclusions.map((inc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#42AF90] shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-3xl border border-[#E4E6E1] p-6">
              <h3 className="text-base font-bold text-[#0B2E33] mb-3">Not Included</h3>
              <ul className="space-y-2.5 text-sm text-[#55615E]">
                {pkg.exclusions.map((exc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-rose-400 font-bold leading-none mt-1">×</span>
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Right column — Sticky Booking Card */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-[#E4E6E1] shadow-md p-5 sm:p-6 space-y-5">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs text-[#55615E]">From per adult</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-[#0B2E33]">{formatINR(pkg.price)}</span>
                  {pkg.originalPrice > pkg.price && (
                    <span className="text-sm text-[#55615E] line-through">
                      {formatINR(pkg.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              <span className="rounded-full bg-[#EEF3EF] text-[#134E4A] px-2.5 py-1 text-[11px] font-semibold">
                {pkg.difficulty}
              </span>
            </div>

            {/* Departure Date */}
            <div>
              <label className="text-xs font-semibold text-[#151A18] flex items-center gap-1.5 mb-2">
                <Calendar className="w-3.5 h-3.5 text-[#42AF90]" />
                Select Departure Date
              </label>
              <select
                value={batchDate}
                onChange={(e) => setBatchDate(e.target.value)}
                className="w-full rounded-xl border border-[#E4E6E1] bg-[#FAF9F5] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
              >
                {pkg.nextBatches.map((b) => (
                  <option key={b.date} value={b.date}>
                    {formatShortDate(b.date)} — {b.seatsLeft} seats left
                  </option>
                ))}
              </select>
            </div>

            {/* Travelers */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#E4E6E1] p-3">
                <p className="text-[11px] text-[#55615E]">Adults (12+)</p>
                <div className="flex items-center justify-between mt-1.5">
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.max(1, a - 1))}
                    className="w-7 h-7 rounded-full border border-[#E4E6E1] font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-bold text-sm">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults((a) => Math.min(16, a + 1))}
                    className="w-7 h-7 rounded-full border border-[#E4E6E1] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E4E6E1] p-3">
                <p className="text-[11px] text-[#55615E]">Kids (5–11)</p>
                <div className="flex items-center justify-between mt-1.5">
                  <button
                    type="button"
                    onClick={() => setKids((k) => Math.max(0, k - 1))}
                    className="w-7 h-7 rounded-full border border-[#E4E6E1] font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-bold text-sm">{kids}</span>
                  <button
                    type="button"
                    onClick={() => setKids((k) => Math.min(10, k + 1))}
                    className="w-7 h-7 rounded-full border border-[#E4E6E1] font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Stay Tier */}
            <div>
              <p className="text-xs font-semibold text-[#151A18] mb-2">Choose Stay Tier</p>
              <div className="space-y-2">
                {TIER_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTierId(t.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      tierId === t.id
                        ? 'border-[#42AF90] bg-[#EEF3EF]'
                        : 'border-[#E4E6E1] hover:border-[#42AF90]/50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B2E33]">{t.label}</p>
                      <p className="text-[11px] text-[#55615E]">{t.desc}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#134E4A] shrink-0 ml-2">
                      {t.perPersonAdd === 0 ? 'Included' : `+${formatINR(t.perPersonAdd)}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Add-ons */}
            <div>
              <p className="text-xs font-semibold text-[#151A18] mb-2">Optional Add-ons</p>
              <div className="space-y-1.5">
                {ADD_ONS.map((add) => {
                  const checked = selectedAddOns.includes(add.id);
                  return (
                    <label
                      key={add.id}
                      className="flex items-start justify-between gap-2 text-xs p-2 rounded-xl hover:bg-[#FAF9F5] cursor-pointer"
                    >
                      <span className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(add.id)}
                          className="mt-0.5 accent-[#42AF90]"
                        />
                        <span>
                          <strong className="font-medium text-[#151A18]">{add.label}</strong>
                          <span className="block text-[11px] text-[#55615E]">{add.note}</span>
                        </span>
                      </span>
                      <span className="font-semibold text-[#0B2E33] whitespace-nowrap">
                        {formatINR(add.price)}
                        {add.perPerson ? '/p' : ''}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Coupon */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#55615E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (HIMALAYA10)"
                  className="w-full rounded-full border border-[#E4E6E1] pl-8 pr-3 py-2 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                />
              </div>
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded-full border border-[#0B2E33] px-4 py-2 text-xs font-semibold text-[#0B2E33] hover:bg-[#EEF3EF] cursor-pointer"
              >
                Apply
              </button>
            </div>

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-[#E4E6E1] space-y-2 text-sm">
              <div className="flex justify-between text-[#55615E]">
                <span>Base Fare ({adults}A{kids > 0 ? `, ${kids}K` : ''})</span>
                <span>{formatINR(pricing.baseTotal)}</span>
              </div>
              {pricing.tierUpgrade > 0 && (
                <div className="flex justify-between text-[#55615E]">
                  <span>Stay Tier Upgrade</span>
                  <span>{formatINR(pricing.tierUpgrade)}</span>
                </div>
              )}
              {pricing.addOnsTotal > 0 && (
                <div className="flex justify-between text-[#55615E]">
                  <span>Add-ons</span>
                  <span>{formatINR(pricing.addOnsTotal)}</span>
                </div>
              )}
              {pricing.discount > 0 && (
                <div className="flex justify-between text-[#42AF90] font-medium">
                  <span>Discount ({appliedCoupon})</span>
                  <span>−{formatINR(pricing.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#55615E]">
                <span>GST (5%)</span>
                <span>{formatINR(pricing.gst)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#0B2E33] text-base pt-2 border-t border-[#E4E6E1]">
                <span>Total Payable</span>
                <span>{formatINR(pricing.total)}</span>
              </div>
            </div>

            {/* Token vs Full Toggle */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMode('token')}
                className={`p-2.5 rounded-xl border font-semibold cursor-pointer ${
                  paymentMode === 'token'
                    ? 'border-[#42AF90] bg-[#EEF3EF] text-[#0B2E33]'
                    : 'border-[#E4E6E1] text-[#55615E]'
                }`}
              >
                Reserve 20%
                <span className="block text-[11px] font-bold">{formatINR(pricing.tokenDeposit)}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('full')}
                className={`p-2.5 rounded-xl border font-semibold cursor-pointer ${
                  paymentMode === 'full'
                    ? 'border-[#42AF90] bg-[#EEF3EF] text-[#0B2E33]'
                    : 'border-[#E4E6E1] text-[#55615E]'
                }`}
              >
                Pay Full
                <span className="block text-[11px] font-bold">{formatINR(pricing.total)}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={openCheckout}
              className="w-full rounded-full bg-[#42AF90] hover:bg-[#349579] text-white py-3.5 text-sm font-semibold transition-colors shadow-sm cursor-pointer"
            >
              {paymentMode === 'token'
                ? `Reserve Now · ${formatINR(payableNow)}`
                : `Book Now · ${formatINR(payableNow)}`}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#55615E]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#42AF90]" />
              Free date reschedule up to 14 days prior
            </p>
            <div className="pt-2 border-t border-[#E4E6E1] text-center">
              <Link
                to="/book"
                className="text-xs font-semibold text-[#134E4A] hover:underline"
              >
                Want a custom trip or standalone stay/cab/guide? Plan &amp; Book →
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky mobile bottom CTA bar */}
      <div className="no-print fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E4E6E1] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-[#55615E]">
            {paymentMode === 'token' ? 'Reserve with 20%' : 'Total price'}
          </p>
          <p className="text-lg font-bold text-[#0B2E33]">{formatINR(payableNow)}</p>
        </div>
        <button
          type="button"
          onClick={openCheckout}
          className="rounded-full bg-[#42AF90] text-white px-6 py-3 text-sm font-semibold cursor-pointer"
        >
          {paymentMode === 'token' ? 'Reserve Seat' : 'Book Tour'}
        </button>
      </div>

      {/* Booking & Payment Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#0B2E33]/60 backdrop-blur-xs"
            onClick={() => step !== 'confirmed' && setCheckoutOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Reservation checkout"
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FAF9F5] rounded-3xl border border-[#E4E6E1] shadow-2xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label="Close checkout"
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#EEF3EF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {step === 'details' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep('payment');
                }}
                className="space-y-4"
              >
                <h3 className="text-2xl font-bold text-[#0B2E33]">Traveler Details</h3>
                <p className="text-sm text-[#55615E]">
                  {pkg.title} · {formatShortDate(batchDate)}
                </p>
                {!user && (
                  <div className="rounded-xl bg-[#EEF3EF] border border-[#42AF90]/30 px-3.5 py-2.5 text-xs text-[#134E4A] flex items-center justify-between gap-2">
                    <span>Sign in with OTP to sync this booking with Your Journeys.</span>
                    <button
                      type="button"
                      onClick={() => openAuthModal(`/packages/${pkg.id}`)}
                      className="font-semibold underline whitespace-nowrap cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">Lead Traveler Name</label>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">WhatsApp / Mobile</label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    required
                    value={guestCity}
                    onChange={(e) => setGuestCity(e.target.value)}
                    placeholder="e.g. Mumbai / Delhi / Bengaluru"
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Special Requests (optional)</label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Jain meals, senior-friendly rooms, pickup note..."
                    className="w-full rounded-xl border border-[#E4E6E1] bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#42AF90]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between text-sm font-semibold text-[#0B2E33]">
                  <span>Amount due now</span>
                  <span className="text-lg">{formatINR(payableNow)}</span>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#42AF90] hover:bg-[#349579] text-white py-3.5 text-sm font-semibold cursor-pointer"
                >
                  Continue to Payment
                </button>
              </form>
            )}

            {step === 'payment' && (
              <form onSubmit={confirmBooking} className="space-y-5">
                <div>
                  <h3 className="text-2xl font-bold text-[#0B2E33]">Complete Reservation</h3>
                  <p className="text-sm text-[#55615E] mt-1">
                    Demo checkout — no real money will be charged.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Card', 'Net Banking'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPayMethod(m)}
                      className={`py-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer ${
                        payMethod === m
                          ? 'border-[#42AF90] bg-[#EEF3EF] text-[#0B2E33]'
                          : 'border-[#E4E6E1] bg-white text-[#55615E]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-[#E4E6E1] p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#55615E]">Package total</span>
                    <span>{formatINR(pricing.total)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#0B2E33]">
                    <span>Paying now ({payMethod})</span>
                    <span>{formatINR(payableNow)}</span>
                  </div>
                  {paymentMode === 'token' && (
                    <div className="flex justify-between text-xs text-[#55615E]">
                      <span>Balance due before trip</span>
                      <span>{formatINR(pricing.balanceDue)}</span>
                    </div>
                  )}
                </div>

                {bookingError && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
                    {bookingError}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submittingBooking}
                    onClick={() => setStep('details')}
                    className="rounded-full border border-[#E4E6E1] px-5 py-3 text-sm font-medium cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="flex-1 rounded-full bg-[#42AF90] hover:bg-[#349579] disabled:opacity-60 text-white py-3 text-sm font-semibold cursor-pointer"
                  >
                    {submittingBooking
                      ? 'Saving Reservation...'
                      : `Confirm & Reserve ${formatINR(payableNow)}`}
                  </button>
                </div>
              </form>
            )}

            {step === 'confirmed' && confirmedBooking && (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#EEF3EF] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-[#42AF90]" />
                </div>
                <h3 className="font-editorial text-3xl font-semibold text-[#0B2E33]">
                  You’re all set for the mountains!
                </h3>
                <p className="text-sm text-[#55615E]">
                  Booking ID:{' '}
                  <strong className="text-[#0B2E33]">{confirmedBooking.id}</strong>
                </p>

                <div className="bg-white rounded-2xl border border-[#E4E6E1] p-4 text-left text-sm space-y-1.5">
                  <p className="font-bold text-[#151A18]">{confirmedBooking.packageTitle}</p>
                  <p className="text-[#55615E]">
                    Departure: {formatShortDate(confirmedBooking.departureDate)} ·{' '}
                    {confirmedBooking.tierLabel}
                  </p>
                  <p className="text-[#55615E]">
                    Travelers: {confirmedBooking.adults} Adults
                    {confirmedBooking.kids > 0 ? `, ${confirmedBooking.kids} Kids` : ''}
                  </p>
                  <p className="text-[#55615E]">
                    Paid: <strong className="text-[#0B2E33]">{formatINR(confirmedBooking.paidAmount)}</strong>
                    {confirmedBooking.balanceDue > 0 &&
                      ` (Balance: ${formatINR(confirmedBooking.balanceDue)})`}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E4E6E1] bg-white px-5 py-2.5 text-sm font-medium cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Receipt
                  </button>
                  <Link
                    to="/journeys"
                    onClick={() => setCheckoutOpen(false)}
                    className="inline-flex items-center justify-center rounded-full bg-[#42AF90] hover:bg-[#349579] text-white px-6 py-2.5 text-sm font-semibold"
                  >
                    View in Your Journeys
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

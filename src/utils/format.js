export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatShortDate(iso) {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateBookingId() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SHK-${year}-${rand}`;
}

export const TIER_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard',
    desc: 'Verified clean 3★ stays & breakfasts',
    multiplier: 1,
    perPersonAdd: 0,
  },
  {
    id: 'deluxe',
    label: 'Deluxe',
    desc: 'Boutique 4★ valley-view stays & breakfast + dinner',
    multiplier: 1.25,
    perPersonAdd: 3500,
  },
  {
    id: 'luxury',
    label: 'Boutique Luxury',
    desc: 'Handpicked heritage resorts, private SUV & all meals',
    multiplier: 1.55,
    perPersonAdd: 8500,
  },
];

export const ADD_ONS = [
  {
    id: 'volvo',
    label: 'AC Volvo / Cab from Delhi or Chandigarh',
    price: 2200,
    perPerson: true,
    note: 'Round-trip comfortable transfers',
  },
  {
    id: 'private-suv',
    label: 'Upgrade to Private Innova Crysta',
    price: 6500,
    perPerson: false,
    note: 'Flat per group for sightseeing',
  },
  {
    id: 'bonfire',
    label: 'Private Bonfire & Himachali Dinner Night',
    price: 1800,
    perPerson: false,
    note: 'Local acoustic evening for your group',
  },
  {
    id: 'insurance',
    label: 'High-Altitude Travel Insurance',
    price: 499,
    perPerson: true,
    note: 'Medical & trip cancellation cover',
  },
];

export const VALID_COUPONS = {
  HIMALAYA10: { percent: 10, label: '10% off Himalayan welcome offer' },
  FIRSTTRIP: { percent: 12, label: '12% off your first booking' },
  GROUP5: { percent: 5, label: '5% extra group savings' },
};

export function calculatePrice({
  basePrice,
  adults,
  kids,
  tierId,
  selectedAddOns = [],
  couponCode = '',
}) {
  const tier = TIER_OPTIONS.find((t) => t.id === tierId) || TIER_OPTIONS[0];
  const kidPrice = Math.round(basePrice * 0.6);
  const baseTotal = basePrice * adults + kidPrice * kids;
  const tierUpgrade = tier.perPersonAdd * (adults + kids);

  const travelersCount = adults + kids;
  const addOnsTotal = selectedAddOns.reduce((sum, id) => {
    const item = ADD_ONS.find((a) => a.id === id);
    if (!item) return sum;
    return sum + (item.perPerson ? item.price * travelersCount : item.price);
  }, 0);

  const subtotal = baseTotal + tierUpgrade + addOnsTotal;
  const normalizedCode = couponCode.trim().toUpperCase();
  const coupon = VALID_COUPONS[normalizedCode] || null;
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const taxable = Math.max(0, subtotal - discount);
  const gst = Math.round(taxable * 0.05);
  const total = taxable + gst;
  const tokenDeposit = Math.round(total * 0.2);

  return {
    baseTotal,
    tierUpgrade,
    addOnsTotal,
    subtotal,
    discount,
    coupon,
    gst,
    total,
    tokenDeposit,
    balanceDue: total - tokenDeposit,
  };
}

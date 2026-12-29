/**
 * Central site configuration for Shikhar Himalayan Tours.
 * Update contact / WhatsApp placeholders here when going live.
 */
export const SITE_CONFIG = {
  brandName: 'Shikhar',
  fullName: 'Shikhar Himalayan Tours',
  tagline: 'Your Himalayas, Curated',
  siteUrl: 'https://shikhar-ruby-chi.vercel.app',
  defaultOgImage: 'https://shikhar-ruby-chi.vercel.app/images/hero-himalaya.webp',
  email: 'hello@shikhartours.in',
  phoneDisplay: '+91 98160 44210',
  // Replace with your verified business WhatsApp number (country code + digits, no spaces/plus)
  whatsappNumber: '919816044210',
  isSampleContact: true,
  hours: 'Daily, 9:00 AM – 9:00 PM IST',
  address: 'Mall Road, Near Old Manali Bridge, Manali, Himachal Pradesh 175131',
  secondaryOffice: 'Shimla Desk, Mall Road, Himachal Pradesh',
};

export function buildWhatsAppUrl(message) {
  const digits = String(SITE_CONFIG.whatsappNumber || '').replace(/\D/g, '');
  const text = encodeURIComponent(
    message || 'Hi Shikhar team, I would like to enquire about a Himachal or Uttarakhand tour package.'
  );
  return `https://wa.me/${digits}?text=${text}`;
}

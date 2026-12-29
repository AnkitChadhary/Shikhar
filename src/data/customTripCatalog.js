/**
 * Clearly-labeled SAMPLE demonstration catalog used ONLY as a graceful fallback
 * when the new Supabase tables (hotels, hotel_room_types, tour_guides) have not
 * been created/seeded yet via supabase/migrations/20261226_custom_trip_platform.sql.
 *
 * Once the migration + seed SQL are executed in Supabase, the app loads live rows
 * directly from PostgreSQL.
 */
import { DESTINATIONS } from './destinations.js';

export const BOOKING_TYPES = [
  {
    id: 'complete_trip',
    label: 'Complete Trip',
    short: 'Destination + Mandatory Hotel + Optional Add-ons',
  },
  {
    id: 'hotel_only',
    label: 'Hotel Only',
    short: 'Standalone stay request',
  },
  {
    id: 'transport_only',
    label: 'Transport Only',
    short: 'One-way or round-trip cab/SUV/bus',
  },
  {
    id: 'guide_only',
    label: 'Tour Guide Only',
    short: 'Local guide & trekking support',
  },
];

export const HOTEL_CATEGORIES = ['All', 'Budget', 'Standard', 'Premium', 'Luxury', 'Homestay'];

export const VEHICLE_OPTIONS = [
  { id: 'Car', label: 'Car (Sedan)', seats: 'Up to 4 passengers', baseEstimate: 3800 },
  { id: 'SUV', label: 'SUV (Innova / Ertiga)', seats: 'Up to 6 passengers', baseEstimate: 5800 },
  { id: 'Tempo Traveller', label: 'Tempo Traveller', seats: 'Up to 12 passengers', baseEstimate: 9200 },
  { id: 'Bus', label: 'Mini / Tourist Bus', seats: 'Up to 28 passengers', baseEstimate: 16500 },
];

export const GUIDE_CATEGORIES = [
  'All',
  'Local sightseeing',
  'Cultural tours',
  'Adventure activities',
  'Nature exploration',
  'Trekking support',
];

export const TRIP_STATUSES = [
  'Pending',
  'Under Review',
  'Awaiting Confirmation',
  'Confirmed',
  'Cancelled',
  'Completed',
];

export const SAMPLE_DESTINATIONS = DESTINATIONS.map((d) => ({
  id: d.id,
  name: d.name,
  state: d.state,
  tagline: d.tagline,
  description: d.description,
  best_season: d.bestSeason,
  altitude: d.altitude,
  ideal_days: d.idealDays,
  image_url: d.image,
  highlights: d.highlights,
  is_sample: true,
}));

export const SAMPLE_HOTELS = [
  {
    id: 'htl-manali-deodar',
    destination_id: 'manali',
    name: 'Deodar Cedar Retreat (Sample)',
    description: 'Quiet pine-framed boutique property near Log Huts with snow-peak balconies.',
    category: 'Premium',
    address: 'Log Huts Area, Manali, HP',
    amenities: ['Mountain View', 'Wi-Fi', 'Breakfast', 'Heater', 'Parking'],
    images: ['/images/manali.webp', '/images/shimla.webp'],
    cancellation_policy: 'Free rescheduling request up to 14 days before check-in; subject to property confirmation.',
    is_sample: true,
    rooms: [
      { id: 'rm-manali-deodar-deluxe', hotel_id: 'htl-manali-deodar', room_name: 'Deluxe Valley View Room', max_occupancy: 3, estimated_price_per_night: 4200, currency: 'INR' },
      { id: 'rm-manali-deodar-suite', hotel_id: 'htl-manali-deodar', room_name: 'Family Duplex Suite', max_occupancy: 4, estimated_price_per_night: 6800, currency: 'INR' },
    ],
  },
  {
    id: 'htl-manali-beas-home',
    destination_id: 'manali',
    name: 'Beas Valley Homestay (Sample)',
    description: 'Warm family-run wooden homestay overlooking apple orchards.',
    category: 'Homestay',
    address: 'Old Manali Road, Manali, HP',
    amenities: ['Home Meals', 'Wi-Fi', 'Balcony', 'Parking'],
    images: ['/images/shimla.webp'],
    cancellation_policy: 'Flexible request policy; confirmed once host verifies dates.',
    is_sample: true,
    rooms: [
      { id: 'rm-manali-home-std', hotel_id: 'htl-manali-beas-home', room_name: 'Orchard Double Room', max_occupancy: 2, estimated_price_per_night: 2400, currency: 'INR' },
    ],
  },
  {
    id: 'htl-manali-pinecrest',
    destination_id: 'manali',
    name: 'Pinecrest Luxury Lodge (Sample)',
    description: 'Upscale Himalayan sanctuary with spa, fireplace lounge, and valley vistas.',
    category: 'Luxury',
    address: 'Prini Heights, Manali, HP',
    amenities: ['Spa', 'Heated Rooms', 'All Meals', 'Bonfire', 'Cab Desk'],
    images: ['/images/manali.webp', '/images/hero-himalaya.webp'],
    cancellation_policy: 'Subject to peak-season property confirmation before final charge.',
    is_sample: true,
    rooms: [
      { id: 'rm-manali-lux-chalet', hotel_id: 'htl-manali-pinecrest', room_name: 'Cedar Chalet Suite', max_occupancy: 3, estimated_price_per_night: 9500, currency: 'INR' },
    ],
  },
  {
    id: 'htl-spiti-kaza-inn',
    destination_id: 'spiti',
    name: 'Kaza Horizon Inn (Sample)',
    description: 'Clean heated rooms with hot water and rooftop stargazing terrace in Kaza.',
    category: 'Standard',
    address: 'New Kaza Road, Spiti, HP',
    amenities: ['Heating', 'Hot Water', 'Dinner', 'Oxygen Support'],
    images: ['/images/spiti.webp'],
    cancellation_policy: 'Weather-flexible policy for high-altitude road advisories.',
    is_sample: true,
    rooms: [
      { id: 'rm-spiti-kaza-std', hotel_id: 'htl-spiti-kaza-inn', room_name: 'Heated Mountain Room', max_occupancy: 2, estimated_price_per_night: 3400, currency: 'INR' },
      { id: 'rm-spiti-kaza-fam', hotel_id: 'htl-spiti-kaza-inn', room_name: 'Family Triple Room', max_occupancy: 3, estimated_price_per_night: 4600, currency: 'INR' },
    ],
  },
  {
    id: 'htl-shimla-ridge',
    destination_id: 'shimla',
    name: 'Mashobra Pines Resort (Sample)',
    description: 'Colonial-style retreat surrounded by quiet deodar woods.',
    category: 'Premium',
    address: 'Mashobra, Shimla, HP',
    amenities: ['Valley View', 'Breakfast', 'Fireplace', 'Wi-Fi'],
    images: ['/images/shimla.webp'],
    cancellation_policy: 'Free rescheduling request up to 14 days prior.',
    is_sample: true,
    rooms: [
      { id: 'rm-shimla-ridge-dlx', hotel_id: 'htl-shimla-ridge', room_name: 'Deodar View Room', max_occupancy: 2, estimated_price_per_night: 4800, currency: 'INR' },
    ],
  },
  {
    id: 'htl-kasol-river',
    destination_id: 'kasol',
    name: 'Parvati Riverside Stay (Sample)',
    description: 'Cozy cottages set beside the rushing river with bonfire evenings.',
    category: 'Budget',
    address: 'Chalal Trail, Kasol, HP',
    amenities: ['Riverside', 'Bonfire', 'Cafe', 'Hot Water'],
    images: ['/images/shimla.webp'],
    cancellation_policy: 'Subject to camp availability confirmation.',
    is_sample: true,
    rooms: [
      { id: 'rm-kasol-river-cottage', hotel_id: 'htl-kasol-river', room_name: 'Riverside Timber Cottage', max_occupancy: 3, estimated_price_per_night: 2100, currency: 'INR' },
    ],
  },
  {
    id: 'htl-rishikesh-jade',
    destination_id: 'rishikesh',
    name: 'Jade Ganga Retreat (Sample)',
    description: 'Peaceful forest-edge stay offering morning yoga and vegetarian dining.',
    category: 'Standard',
    address: 'Tapovan, Rishikesh, UK',
    amenities: ['Yoga Deck', 'Satvik Meals', 'Wi-Fi', 'AC'],
    images: ['/images/rishikesh.webp'],
    cancellation_policy: 'Free rescheduling request up to 7 days prior.',
    is_sample: true,
    rooms: [
      { id: 'rm-rishikesh-jade-dlx', hotel_id: 'htl-rishikesh-jade', room_name: 'Garden Forest Room', max_occupancy: 2, estimated_price_per_night: 3100, currency: 'INR' },
    ],
  },
  {
    id: 'htl-nainital-lake',
    destination_id: 'nainital',
    name: 'Kumaon Lakeview House (Sample)',
    description: 'Family-friendly rooms with serene lake reflections and mall access.',
    category: 'Premium',
    address: 'Tallital, Nainital, UK',
    amenities: ['Lake View', 'Family Rooms', 'Breakfast', 'Parking'],
    images: ['/images/nainital.webp'],
    cancellation_policy: 'Free rescheduling request up to 14 days prior.',
    is_sample: true,
    rooms: [
      { id: 'rm-nainital-lake-fam', hotel_id: 'htl-nainital-lake', room_name: 'Lakeview Family Room', max_occupancy: 4, estimated_price_per_night: 4900, currency: 'INR' },
    ],
  },
  {
    id: 'htl-kedarnath-base',
    destination_id: 'kedarnath',
    name: 'Mandakini Comfort Stay (Sample)',
    description: 'Warm, clean yatra accommodation in Guptkashi with satvik meals.',
    category: 'Standard',
    address: 'Guptkashi Main Road, UK',
    amenities: ['Heated Blankets', 'Hot Water', 'Satvik Meals', 'Parking'],
    images: ['/images/kedarnath.webp'],
    cancellation_policy: 'Yatra weather advisory flexibility applies.',
    is_sample: true,
    rooms: [
      { id: 'rm-kedarnath-base-std', hotel_id: 'htl-kedarnath-base', room_name: 'Warm Yatra Double Room', max_occupancy: 2, estimated_price_per_night: 3200, currency: 'INR' },
    ],
  },
  {
    id: 'htl-auli-meadow',
    destination_id: 'auli',
    name: 'Nanda Alpine Cottages (Sample)',
    description: 'Wooden cottages facing snow summits near the Auli ropeway base.',
    category: 'Premium',
    address: 'Joshimath-Auli Road, UK',
    amenities: ['Summit View', 'Heater', 'Breakfast & Dinner', 'Bonfire'],
    images: ['/images/auli.webp'],
    cancellation_policy: 'Confirmed once winter/summer slot is checked.',
    is_sample: true,
    rooms: [
      { id: 'rm-auli-meadow-cot', hotel_id: 'htl-auli-meadow', room_name: 'Alpine View Cottage', max_occupancy: 3, estimated_price_per_night: 5200, currency: 'INR' },
    ],
  },
  {
    id: 'htl-mussoorie-cloud',
    destination_id: 'mussoorie',
    name: 'Landour Cloud Cottage (Sample)',
    description: 'Intimate hillside homestay walking distance to Landour cafés.',
    category: 'Homestay',
    address: 'Sister’s Bazaar, Landour, UK',
    amenities: ['Valley View', 'Breakfast', 'Wi-Fi', 'Terrace'],
    images: ['/images/nainital.webp'],
    cancellation_policy: 'Flexible request policy; confirmed by host.',
    is_sample: true,
    rooms: [
      { id: 'rm-mussoorie-cloud-std', hotel_id: 'htl-mussoorie-cloud', room_name: 'Cloud Terrace Room', max_occupancy: 2, estimated_price_per_night: 3600, currency: 'INR' },
    ],
  },
  {
    id: 'htl-dharamshala-tea',
    destination_id: 'dharamshala',
    name: 'Dhauladhar Tea Estate Stay (Sample)',
    description: 'Peaceful hillside retreat overlooking Kangra tea gardens near McLeodGanj.',
    category: 'Standard',
    address: 'Naddi Village Road, Dharamshala, HP',
    amenities: ['Mountain View', 'Wi-Fi', 'Breakfast', 'Heater', 'Parking'],
    images: ['/images/manali.webp'],
    cancellation_policy: 'Free rescheduling request up to 14 days before check-in; subject to property confirmation.',
    is_sample: true,
    rooms: [
      { id: 'rm-dharamshala-tea-dlx', hotel_id: 'htl-dharamshala-tea', room_name: 'Kangra Valley Deluxe Room', max_occupancy: 3, estimated_price_per_night: 3500, currency: 'INR' },
    ],
  },
  {
    id: 'htl-kinnaur-sangla',
    destination_id: 'kinnaur',
    name: 'Baspa Valley Orchard Lodge (Sample)',
    description: 'Cozy stone-and-timber lodge surrounded by apple orchards in Sangla.',
    category: 'Homestay',
    address: 'Sangla-Chitkul Road, Kinnaur, HP',
    amenities: ['Valley View', 'Heater', 'Home Meals', 'Hot Water'],
    images: ['/images/spiti.webp'],
    cancellation_policy: 'Weather-flexible policy for high-altitude road advisories.',
    is_sample: true,
    rooms: [
      { id: 'rm-kinnaur-sangla-std', hotel_id: 'htl-kinnaur-sangla', room_name: 'Orchard View Double Room', max_occupancy: 2, estimated_price_per_night: 3200, currency: 'INR' },
    ],
  },
  {
    id: 'htl-vof-ghangaria',
    destination_id: 'valley-of-flowers',
    name: 'Ghangaria Meadow Base Camp (Sample)',
    description: 'Comfortable seasonal base-camp rooms for Valley of Flowers & Hemkund trekkers.',
    category: 'Budget',
    address: 'Ghangaria Main Trail, Chamoli, UK',
    amenities: ['Hot Water', 'Satvik Meals', 'Warm Blankets', 'Trek Desk'],
    images: ['/images/auli.webp'],
    cancellation_policy: 'Seasonal trek weather flexibility applies.',
    is_sample: true,
    rooms: [
      { id: 'rm-vof-ghangaria-std', hotel_id: 'htl-vof-ghangaria', room_name: 'Base Camp Double Room', max_occupancy: 2, estimated_price_per_night: 2600, currency: 'INR' },
    ],
  },
];

export const SAMPLE_GUIDES = [
  { id: 'gd-manali-rohan', name: 'Rohan Thakur (Sample Profile)', destination_id: 'manali', languages: ['Hindi', 'English', 'Pahadi'], specialization: 'Local sightseeing', experience_description: 'Sample profile: covers Hadimba, Naggar heritage spots, Old Manali trails, and seasonal viewpoints.', estimated_daily_rate: 1800, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-manali-kavita', name: 'Kavita Negi (Sample Profile)', destination_id: 'manali', languages: ['Hindi', 'English'], specialization: 'Nature exploration', experience_description: 'Sample profile: gentle valley walks, orchard visits, and photography viewpoints around Kullu-Manali.', estimated_daily_rate: 2100, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-spiti-tenzin', name: 'Tenzin Dorje (Sample Profile)', destination_id: 'spiti', languages: ['Hindi', 'English', 'Tibetan'], specialization: 'Cultural tours', experience_description: 'Sample profile: monastery etiquette, local Spitian history, and high-altitude pacing guidance.', estimated_daily_rate: 2800, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-shimla-amit', name: 'Amit Verma (Sample Profile)', destination_id: 'shimla', languages: ['Hindi', 'English'], specialization: 'Cultural tours', experience_description: 'Sample profile: Shimla heritage architecture walks and quiet forest routes in Mashobra.', estimated_daily_rate: 1600, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-rishikesh-meera', name: 'Meera Joshi (Sample Profile)', destination_id: 'rishikesh', languages: ['Hindi', 'English'], specialization: 'Adventure activities', experience_description: 'Sample profile: sightseeing, safe riverside walks, and coordinating certified rafting operators.', estimated_daily_rate: 1700, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-kedarnath-vikram', name: 'Vikram Rawat (Sample Profile)', destination_id: 'kedarnath', languages: ['Hindi', 'Garhwali', 'English'], specialization: 'Trekking support', experience_description: 'Sample profile: paced pilgrimage route support for families and seniors between Sonprayag & Kedarnath.', estimated_daily_rate: 2500, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-auli-deepak', name: 'Deepak Bisht (Sample Profile)', destination_id: 'auli', languages: ['Hindi', 'English'], specialization: 'Trekking support', experience_description: 'Sample profile: Gorson Bugyal, Tungnath, and Chandrashila alpine day treks.', estimated_daily_rate: 2400, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-nainital-neha', name: 'Neha Pant (Sample Profile)', destination_id: 'nainital', languages: ['Hindi', 'English'], specialization: 'Local sightseeing', experience_description: 'Sample profile: Kumaon lakes tour, Mukteshwar orchards, and local food stops.', estimated_daily_rate: 1500, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-kasol-arjun', name: 'Arjun Rana (Sample Profile)', destination_id: 'kasol', languages: ['Hindi', 'English', 'Pahadi'], specialization: 'Trekking support', experience_description: 'Sample profile: Kheerganga, Tosh, and Chalal valley trail support.', estimated_daily_rate: 1700, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-dharamshala-tashi', name: 'Tashi Namgyal (Sample Profile)', destination_id: 'dharamshala', languages: ['Hindi', 'English', 'Tibetan'], specialization: 'Cultural tours', experience_description: 'Sample profile: McLeodGanj monasteries, Triund ridge, and Bir local insights.', estimated_daily_rate: 1900, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-kinnaur-dev', name: 'Devendra Negi (Sample Profile)', destination_id: 'kinnaur', languages: ['Hindi', 'English'], specialization: 'Nature exploration', experience_description: 'Sample profile: Kalpa viewpoints, Sangla orchards, and Chitkul border village routes.', estimated_daily_rate: 2300, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-mussoorie-priya', name: 'Priya Dobhal (Sample Profile)', destination_id: 'mussoorie', languages: ['Hindi', 'English'], specialization: 'Local sightseeing', experience_description: 'Sample profile: Landour heritage walks, Lal Tibba, and quiet hill trails.', estimated_daily_rate: 1500, availability_label: 'Request to confirm availability', is_sample: true },
  { id: 'gd-vof-harish', name: 'Harish Chauhan (Sample Profile)', destination_id: 'valley-of-flowers', languages: ['Hindi', 'Garhwali', 'English'], specialization: 'Trekking support', experience_description: 'Sample profile: seasonal wildflower meadow hikes and Hemkund trail pacing.', estimated_daily_rate: 2400, availability_label: 'Request to confirm availability', is_sample: true },
];

BEGIN;
-- =====================================================================
-- SHIKHAR — Sample Demonstration Catalog Seed Data
-- File: 20261226_custom_trip_sample_seed.sql
-- Execute SECOND (after 20261226_custom_trip_platform.sql) in:
-- Supabase Dashboard -> SQL Editor
--
-- All rows are marked is_sample = true so you can easily replace or
-- remove demonstration entries once real partner hotels & guides onboard.
-- =====================================================================

-- 1. Destinations
insert into public.destinations (id, name, state, tagline, description, best_season, altitude, ideal_days, image_url, highlights, is_sample)
values
  ('manali', 'Manali & Solang Valley', 'Himachal Pradesh', 'Snow-dusted peaks, apple orchards & cosy Old Manali cafés', 'Set beside the gushing Beas river, Manali blends cedar-scented calm with high-altitude adventure.', 'Oct – Jun', '2,050 m', '4–6 Days', '/images/manali.webp', array['Solang Valley','Atal Tunnel','Rohtang Pass','Old Manali Cafés','Hadimba Temple'], true),
  ('spiti', 'Spiti Valley', 'Himachal Pradesh', 'High-altitude monasteries, turquoise lakes & starry skies', 'A dramatic cold-desert mountain valley known for Buddhist gompas and Chandratal Lake.', 'May – Oct', '3,800 m', '7–9 Days', '/images/spiti.webp', array['Key Monastery','Chandratal Lake','Kaza','Hikkim Post Office','Kunzum Pass'], true),
  ('shimla', 'Shimla & Kufri', 'Himachal Pradesh', 'Heritage toy-train charm nestled in misty deodar hills', 'Walk cedar-lined promenades and unwind in peaceful hillside cottages in Mashobra and Kufri.', 'Year-round', '2,276 m', '3–4 Days', '/images/shimla.webp', array['The Ridge','Mall Road','Kufri','Toy Train','Mashobra'], true),
  ('kasol', 'Kasol & Parvati Valley', 'Himachal Pradesh', 'Riverside trails, pine forests & slow Himalayan mornings', 'Wake up beside the Parvati river in pine-scented mountain calm.', 'Mar – Nov', '1,580 m', '3–5 Days', '/images/shimla.webp', array['Kheerganga Trek','Chalal','Tosh Village','Manikaran Sahib'], true),
  ('dharamshala', 'Dharamshala & Bir Billing', 'Himachal Pradesh', 'Tibetan culture, Dhauladhar views & paragliding skies', 'Combine peaceful monastery mornings in McLeodGanj with sunset paragliding in Bir Billing.', 'Sep – Jun', '1,457 m', '4–5 Days', '/images/manali.webp', array['McLeodGanj','Triund Trek','Bir Paragliding','Tea Gardens'], true),
  ('kinnaur', 'Kinnaur & Chitkul', 'Himachal Pradesh', 'India’s last border village framed by snow & apple valleys', 'Dramatic cliffside drives and views of Kinner Kailash from Kalpa and Sangla.', 'Apr – Oct', '3,450 m', '5–6 Days', '/images/spiti.webp', array['Sangla Valley','Chitkul Village','Kalpa Sunrise','Baspa River'], true),
  ('rishikesh', 'Rishikesh', 'Uttarakhand', 'Emerald Ganga waters, evening aarti & forest retreats', 'Mix soul-stirring Ganga aarti and quiet yoga mornings with guided rafting.', 'Sep – May', '372 m', '2–4 Days', '/images/rishikesh.webp', array['Triveni Ghat Aarti','River Rafting','Ram Jhula','Yoga Retreats'], true),
  ('nainital', 'Nainital & Bhimtal', 'Uttarakhand', 'Tranquil emerald lakes & gentle Kumaon hill charm', 'Serene lake district beloved by Indian families and couples.', 'Year-round', '2,084 m', '3–4 Days', '/images/nainital.webp', array['Naini Lake','Bhimtal','Snow View Point','Mukteshwar'], true),
  ('kedarnath', 'Kedarnath & Chardham', 'Uttarakhand', 'Sacred Himalayan pilgrimage amid soaring snow summits', 'Comfortably paced spiritual journeys with warm stays and ground support.', 'May – Oct', '3,583 m', '5–9 Days', '/images/kedarnath.webp', array['Kedarnath Temple','Guptkashi','Badrinath Dham','Rudraprayag'], true),
  ('auli', 'Auli & Chopta', 'Uttarakhand', 'Alpine meadows, cable cars & views of Nanda Devi', 'Ski slopes in winter and blooming bugyals beneath towering peaks in summer.', 'Dec – Mar / May – Oct', '2,800 m', '4–5 Days', '/images/auli.webp', array['Auli Ropeway','Gorson Bugyal','Tungnath Temple','Chandrashila'], true),
  ('mussoorie', 'Mussoorie & Landour', 'Uttarakhand', 'Bakeries in the clouds, pine walks & Doon valley sunsets', 'Long weekends filled with old-world bakeries and quiet Landour ridges.', 'Mar – Jun / Sep – Dec', '2,005 m', '2–3 Days', '/images/nainital.webp', array['Landour Bakehouse','Camel’s Back Road','Lal Tibba','George Everest'], true),
  ('valley-of-flowers', 'Valley of Flowers', 'Uttarakhand', 'UNESCO alpine paradise carpeted in wild Himalayan blooms', 'Guided seasonal treks through rare Himalayan wildflower meadows.', 'Jul – Sep', '3,658 m', '5–6 Days', '/images/auli.webp', array['Valley of Flowers Trek','Hemkund Sahib','Ghangaria Base'], true)
on conflict (id) do nothing;

-- 2. Sample Hotels (clearly marked is_sample = true)
insert into public.hotels (id, destination_id, name, description, category, address, amenities, images, is_sample)
values
  ('htl-manali-deodar', 'manali', 'Deodar Cedar Retreat (Sample)', 'Quiet pine-framed boutique property near Log Huts with snow-peak balconies.', 'Premium', 'Log Huts Area, Manali, HP', array['Mountain View','Wi-Fi','Breakfast','Heater','Parking'], array['/images/manali.webp','/images/shimla.webp'], true),
  ('htl-manali-beas-home', 'manali', 'Beas Valley Homestay (Sample)', 'Warm family-run wooden homestay overlooking apple orchards.', 'Homestay', 'Old Manali Road, Manali, HP', array['Home Meals','Wi-Fi','Balcony','Parking'], array['/images/shimla.webp'], true),
  ('htl-manali-pinecrest', 'manali', 'Pinecrest Luxury Lodge (Sample)', 'Upscale Himalayan sanctuary with spa, fireplace lounge, and valley vistas.', 'Luxury', 'Prini Heights, Manali, HP', array['Spa','Heated Rooms','All Meals','Bonfire','Cab Desk'], array['/images/manali.webp','/images/hero-himalaya.webp'], true),
  ('htl-spiti-kaza-inn', 'spiti', 'Kaza Horizon Inn (Sample)', 'Clean heated rooms with hot water and rooftop stargazing terrace in Kaza.', 'Standard', 'New Kaza Road, Spiti, HP', array['Heating','Hot Water','Dinner','Oxygen Support'], array['/images/spiti.webp'], true),
  ('htl-shimla-ridge', 'shimla', 'Mashobra Pines Resort (Sample)', 'Colonial-style retreat surrounded by quiet deodar woods.', 'Premium', 'Mashobra, Shimla, HP', array['Valley View','Breakfast','Fireplace','Wi-Fi'], array['/images/shimla.webp'], true),
  ('htl-kasol-river', 'kasol', 'Parvati Riverside Stay (Sample)', 'Cozy cottages set beside the rushing river with bonfire evenings.', 'Budget', 'Chalal Trail, Kasol, HP', array['Riverside','Bonfire','Cafe','Hot Water'], array['/images/shimla.webp'], true),
  ('htl-rishikesh-jade', 'rishikesh', 'Jade Ganga Retreat (Sample)', 'Peaceful forest-edge stay offering morning yoga and vegetarian dining.', 'Standard', 'Tapovan, Rishikesh, UK', array['Yoga Deck','Satvik Meals','Wi-Fi','AC'], array['/images/rishikesh.webp'], true),
  ('htl-nainital-lake', 'nainital', 'Kumaon Lakeview House (Sample)', 'Family-friendly rooms with serene lake reflections and mall access.', 'Premium', 'Tallital, Nainital, UK', array['Lake View','Family Rooms','Breakfast','Parking'], array['/images/nainital.webp'], true),
  ('htl-kedarnath-base', 'kedarnath', 'Mandakini Comfort Stay (Sample)', 'Warm, clean yatra accommodation in Guptkashi with satvik meals.', 'Standard', 'Guptkashi Main Road, UK', array['Heated Blankets','Hot Water','Satvik Meals','Parking'], array['/images/kedarnath.webp'], true),
  ('htl-auli-meadow', 'auli', 'Nanda Alpine Cottages (Sample)', 'Wooden cottages facing snow summits near the Auli ropeway base.', 'Premium', 'Joshimath-Auli Road, UK', array['Summit View','Heater','Breakfast & Dinner','Bonfire'], array['/images/auli.webp'], true),
  ('htl-mussoorie-cloud', 'mussoorie', 'Landour Cloud Cottage (Sample)', 'Intimate hillside homestay walking distance to Landour cafés.', 'Homestay', 'Sister’s Bazaar, Landour, UK', array['Valley View','Breakfast','Wi-Fi','Terrace'], array['/images/nainital.webp'], true),
  ('htl-dharamshala-tea', 'dharamshala', 'Dhauladhar Tea Estate Stay (Sample)', 'Peaceful hillside retreat overlooking Kangra tea gardens near McLeodGanj.', 'Standard', 'Naddi Village Road, Dharamshala, HP', array['Mountain View','Wi-Fi','Breakfast','Heater','Parking'], array['/images/manali.webp'], true),
  ('htl-kinnaur-sangla', 'kinnaur', 'Baspa Valley Orchard Lodge (Sample)', 'Cozy stone-and-timber lodge surrounded by apple orchards in Sangla.', 'Homestay', 'Sangla-Chitkul Road, Kinnaur, HP', array['Valley View','Heater','Home Meals','Hot Water'], array['/images/spiti.webp'], true),
  ('htl-vof-ghangaria', 'valley-of-flowers', 'Ghangaria Meadow Base Camp (Sample)', 'Comfortable seasonal base-camp rooms for Valley of Flowers & Hemkund trekkers.', 'Budget', 'Ghangaria Main Trail, Chamoli, UK', array['Hot Water','Satvik Meals','Warm Blankets','Trek Desk'], array['/images/auli.webp'], true)
on conflict (id) do nothing;

-- 3. Sample Room Types
insert into public.hotel_room_types (id, hotel_id, room_name, max_occupancy, estimated_price_per_night, is_sample)
values
  ('rm-manali-deodar-deluxe', 'htl-manali-deodar', 'Deluxe Valley View Room', 3, 4200, true),
  ('rm-manali-deodar-suite', 'htl-manali-deodar', 'Family Duplex Suite', 4, 6800, true),
  ('rm-manali-home-std', 'htl-manali-beas-home', 'Orchard Double Room', 2, 2400, true),
  ('rm-manali-lux-chalet', 'htl-manali-pinecrest', 'Cedar Chalet Suite', 3, 9500, true),
  ('rm-spiti-kaza-std', 'htl-spiti-kaza-inn', 'Heated Mountain Room', 2, 3400, true),
  ('rm-spiti-kaza-fam', 'htl-spiti-kaza-inn', 'Family Triple Room', 3, 4600, true),
  ('rm-shimla-ridge-dlx', 'htl-shimla-ridge', 'Deodar View Room', 2, 4800, true),
  ('rm-kasol-river-cottage', 'htl-kasol-river', 'Riverside Timber Cottage', 3, 2100, true),
  ('rm-rishikesh-jade-dlx', 'htl-rishikesh-jade', 'Garden Forest Room', 2, 3100, true),
  ('rm-nainital-lake-fam', 'htl-nainital-lake', 'Lakeview Family Room', 4, 4900, true),
  ('rm-kedarnath-base-std', 'htl-kedarnath-base', 'Warm Yatra Double Room', 2, 3200, true),
  ('rm-auli-meadow-cot', 'htl-auli-meadow', 'Alpine View Cottage', 3, 5200, true),
  ('rm-mussoorie-cloud-std', 'htl-mussoorie-cloud', 'Cloud Terrace Room', 2, 3600, true),
  ('rm-dharamshala-tea-dlx', 'htl-dharamshala-tea', 'Kangra Valley Deluxe Room', 3, 3500, true),
  ('rm-kinnaur-sangla-std', 'htl-kinnaur-sangla', 'Orchard View Double Room', 2, 3200, true),
  ('rm-vof-ghangaria-std', 'htl-vof-ghangaria', 'Base Camp Double Room', 2, 2600, true)
on conflict (id) do nothing;

-- 4. Sample Tour Guides (clearly marked is_sample = true; no fake verified licenses)
insert into public.tour_guides (id, name, destination_id, languages, specialization, experience_description, estimated_daily_rate, is_sample)
values
  ('gd-manali-rohan', 'Rohan Thakur (Sample Profile)', 'manali', array['Hindi','English','Pahadi'], 'Local sightseeing', 'Sample profile: covers Hadimba, Naggar heritage spots, Old Manali trails, and seasonal viewpoints.', 1800, true),
  ('gd-manali-kavita', 'Kavita Negi (Sample Profile)', 'manali', array['Hindi','English'], 'Nature exploration', 'Sample profile: gentle valley walks, orchard visits, and photography viewpoints around Kullu-Manali.', 2100, true),
  ('gd-spiti-tenzin', 'Tenzin Dorje (Sample Profile)', 'spiti', array['Hindi','English','Tibetan'], 'Cultural tours', 'Sample profile: monastery etiquette, local Spitian history, and high-altitude pacing guidance.', 2800, true),
  ('gd-shimla-amit', 'Amit Verma (Sample Profile)', 'shimla', array['Hindi','English'], 'Cultural tours', 'Sample profile: Shimla heritage architecture walks and quiet forest routes in Mashobra.', 1600, true),
  ('gd-rishikesh-meera', 'Meera Joshi (Sample Profile)', 'rishikesh', array['Hindi','English'], 'Adventure activities', 'Sample profile: sightseeing, safe riverside walks, and coordinating certified rafting operators.', 1700, true),
  ('gd-kedarnath-vikram', 'Vikram Rawat (Sample Profile)', 'kedarnath', array['Hindi','Garhwali','English'], 'Trekking support', 'Sample profile: paced pilgrimage route support for families and seniors between Sonprayag & Kedarnath.', 2500, true),
  ('gd-auli-deepak', 'Deepak Bisht (Sample Profile)', 'auli', array['Hindi','English'], 'Trekking support', 'Sample profile: Gorson Bugyal, Tungnath, and Chandrashila alpine day treks.', 2400, true),
  ('gd-nainital-neha', 'Neha Pant (Sample Profile)', 'nainital', array['Hindi','English'], 'Local sightseeing', 'Sample profile: Kumaon lakes tour, Mukteshwar orchards, and local food stops.', 1500, true),
  ('gd-kasol-arjun', 'Arjun Rana (Sample Profile)', 'kasol', array['Hindi','English','Pahadi'], 'Trekking support', 'Sample profile: Kheerganga, Tosh, and Chalal valley trail support.', 1700, true),
  ('gd-dharamshala-tashi', 'Tashi Namgyal (Sample Profile)', 'dharamshala', array['Hindi','English','Tibetan'], 'Cultural tours', 'Sample profile: McLeodGanj monasteries, Triund ridge, and Bir local insights.', 1900, true),
  ('gd-kinnaur-dev', 'Devendra Negi (Sample Profile)', 'kinnaur', array['Hindi','English'], 'Nature exploration', 'Sample profile: Kalpa viewpoints, Sangla orchards, and Chitkul border village routes.', 2300, true),
  ('gd-mussoorie-priya', 'Priya Dobhal (Sample Profile)', 'mussoorie', array['Hindi','English'], 'Local sightseeing', 'Sample profile: Landour heritage walks, Lal Tibba, and quiet hill trails.', 1500, true),
  ('gd-vof-harish', 'Harish Chauhan (Sample Profile)', 'valley-of-flowers', array['Hindi','Garhwali','English'], 'Trekking support', 'Sample profile: seasonal wildflower meadow hikes and Hemkund trail pacing.', 2400, true)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
COMMIT;

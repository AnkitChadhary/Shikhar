BEGIN;
-- =====================================================================
-- SHIKHAR — Travel Customization & Booking Platform Schema Migration
-- File: 20261226_custom_trip_platform.sql
-- Execute AFTER 20261226_passwordless_auth_profiles.sql and BEFORE
-- 20261226_custom_trip_sample_seed.sql in:
-- Supabase Dashboard -> SQL Editor (project: shikhar-himalayan-tours)
--
-- Non-destructive:
-- - Does NOT drop, alter, or delete profiles, bookings, wishlists,
--   trip_enquiries, contact_enquiries, newsletter_subscribers, or auth.users.
-- - Uses IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS safely.
-- - All admin checks use JWT app_metadata.role = 'admin' (NEVER user_metadata).
-- - gen_random_uuid() is built into PostgreSQL 13+ (Supabase runs PG15/17).
-- =====================================================================

-- 0a. Shared updated_at trigger helper (idempotent; also used by legacy tables)
--     Do NOT drop this function in rollback — existing Shikhar tables depend on it.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 0b. Admin authorization helper (checks server-controlled app_metadata only)
--     NOTE: anon requires EXECUTE because public catalog SELECT policies
--     reference public.is_admin(); it safely evaluates to false for anon.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 1. Service Providers (future verified provider registry; admin-only)
create table if not exists public.service_providers (
  id uuid primary key default gen_random_uuid(),
  provider_type text not null check (provider_type in ('hotel', 'transport', 'guide')),
  business_name text not null check (char_length(trim(business_name)) >= 2),
  contact_information jsonb not null default '{}'::jsonb,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'suspended')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.service_providers enable row level security;
revoke all on table public.service_providers from public, anon, authenticated;
grant select, insert, update, delete on table public.service_providers to authenticated;

drop policy if exists "Admins manage service providers" on public.service_providers;
create policy "Admins manage service providers"
  on public.service_providers for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 2. Destinations catalog (matches existing frontend slugs like 'manali', 'spiti')
create table if not exists public.destinations (
  id text primary key,
  name text not null,
  state text not null,
  tagline text,
  description text,
  best_season text,
  altitude text,
  ideal_days text,
  image_url text,
  highlights text[] not null default '{}',
  is_active boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.destinations enable row level security;
revoke all on table public.destinations from public, anon, authenticated;
grant select on table public.destinations to anon, authenticated;
grant insert, update, delete on table public.destinations to authenticated;

drop policy if exists "Anyone can view active destinations" on public.destinations;
create policy "Anyone can view active destinations"
  on public.destinations for select
  to anon, authenticated
  using (is_active = true or (select public.is_admin()));

-- Split admin write policies to avoid overlapping permissive SELECT policies
drop policy if exists "Admins manage destinations" on public.destinations;
drop policy if exists "Admins insert destinations" on public.destinations;
create policy "Admins insert destinations"
  on public.destinations for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update destinations" on public.destinations;
create policy "Admins update destinations"
  on public.destinations for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete destinations" on public.destinations;
create policy "Admins delete destinations"
  on public.destinations for delete
  to authenticated
  using ((select public.is_admin()));

-- 3. Hotels catalog (admin-confirmed inventory; never claims fake real-time availability)
create table if not exists public.hotels (
  id text primary key,
  destination_id text not null references public.destinations (id) on delete restrict,
  provider_id uuid references public.service_providers (id) on delete set null,
  name text not null,
  description text not null,
  category text not null check (category in ('Budget', 'Standard', 'Premium', 'Luxury', 'Homestay')),
  address text not null,
  amenities text[] not null default '{}',
  images text[] not null default '{}',
  cancellation_policy text not null default 'Free rescheduling request up to 14 days before check-in; subject to property confirmation.',
  status text not null default 'active' check (status in ('active', 'inactive')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hotels_destination_status on public.hotels (destination_id, status);

alter table public.hotels enable row level security;
revoke all on table public.hotels from public, anon, authenticated;
grant select on table public.hotels to anon, authenticated;
grant insert, update, delete on table public.hotels to authenticated;

drop policy if exists "Anyone can view active hotels" on public.hotels;
create policy "Anyone can view active hotels"
  on public.hotels for select
  to anon, authenticated
  using (status = 'active' or (select public.is_admin()));

drop policy if exists "Admins manage hotels" on public.hotels;
drop policy if exists "Admins insert hotels" on public.hotels;
create policy "Admins insert hotels"
  on public.hotels for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update hotels" on public.hotels;
create policy "Admins update hotels"
  on public.hotels for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete hotels" on public.hotels;
create policy "Admins delete hotels"
  on public.hotels for delete
  to authenticated
  using ((select public.is_admin()));

-- 4. Hotel Room Types
create table if not exists public.hotel_room_types (
  id text primary key,
  hotel_id text not null references public.hotels (id) on delete cascade,
  room_name text not null,
  max_occupancy integer not null check (max_occupancy >= 1 and max_occupancy <= 12),
  estimated_price_per_night numeric(12, 2) not null check (estimated_price_per_night >= 0),
  currency text not null default 'INR',
  status text not null default 'active' check (status in ('active', 'inactive')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, hotel_id)
);

create index if not exists idx_room_types_hotel on public.hotel_room_types (hotel_id, status);

alter table public.hotel_room_types enable row level security;
revoke all on table public.hotel_room_types from public, anon, authenticated;
grant select on table public.hotel_room_types to anon, authenticated;
grant insert, update, delete on table public.hotel_room_types to authenticated;

drop policy if exists "Anyone can view active room types" on public.hotel_room_types;
create policy "Anyone can view active room types"
  on public.hotel_room_types for select
  to anon, authenticated
  using (status = 'active' or (select public.is_admin()));

drop policy if exists "Admins manage room types" on public.hotel_room_types;
drop policy if exists "Admins insert room types" on public.hotel_room_types;
create policy "Admins insert room types"
  on public.hotel_room_types for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update room types" on public.hotel_room_types;
create policy "Admins update room types"
  on public.hotel_room_types for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete room types" on public.hotel_room_types;
create policy "Admins delete room types"
  on public.hotel_room_types for delete
  to authenticated
  using ((select public.is_admin()));

-- 5. Tour Guides catalog
create table if not exists public.tour_guides (
  id text primary key,
  provider_id uuid references public.service_providers (id) on delete set null,
  name text not null,
  destination_id text not null references public.destinations (id) on delete restrict,
  languages text[] not null default '{}',
  specialization text not null check (specialization in (
    'Local sightseeing',
    'Cultural tours',
    'Adventure activities',
    'Nature exploration',
    'Trekking support'
  )),
  experience_description text not null,
  estimated_daily_rate numeric(12, 2) not null check (estimated_daily_rate >= 0),
  currency text not null default 'INR',
  availability_label text not null default 'Request to confirm availability',
  status text not null default 'active' check (status in ('active', 'inactive')),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, destination_id)
);

create index if not exists idx_guides_destination_status on public.tour_guides (destination_id, status);

alter table public.tour_guides enable row level security;
revoke all on table public.tour_guides from public, anon, authenticated;
grant select on table public.tour_guides to anon, authenticated;
grant insert, update, delete on table public.tour_guides to authenticated;

drop policy if exists "Anyone can view active tour guides" on public.tour_guides;
create policy "Anyone can view active tour guides"
  on public.tour_guides for select
  to anon, authenticated
  using (status = 'active' or (select public.is_admin()));

drop policy if exists "Admins manage tour guides" on public.tour_guides;
drop policy if exists "Admins insert tour guides" on public.tour_guides;
create policy "Admins insert tour guides"
  on public.tour_guides for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins update tour guides" on public.tour_guides;
create policy "Admins update tour guides"
  on public.tour_guides for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins delete tour guides" on public.tour_guides;
create policy "Admins delete tour guides"
  on public.tour_guides for delete
  to authenticated
  using ((select public.is_admin()));

-- 6. Master Trip Requests (supports complete_trip + standalone hotel/transport/guide)
--    Separate from legacy fixed-package public.bookings so existing bookings are untouched.
create table if not exists public.trip_requests (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  destination_id text not null references public.destinations (id) on delete restrict,
  booking_type text not null check (booking_type in ('complete_trip', 'hotel_only', 'transport_only', 'guide_only')),
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  adults integer not null default 1 check (adults >= 1 and adults <= 50),
  children integer not null default 0 check (children >= 0 and children <= 50),
  travel_preferences text,
  special_requirements text,
  estimated_total numeric(12, 2) not null default 0 check (estimated_total >= 0),
  confirmed_total numeric(12, 2) check (confirmed_total is null or confirmed_total >= 0),
  currency text not null default 'INR',
  -- Payment-ready fields (no card details stored; future Razorpay test mode integration)
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'partially_paid', 'paid', 'refunded')),
  status text not null default 'Pending' check (status in (
    'Pending',
    'Under Review',
    'Awaiting Confirmation',
    'Confirmed',
    'Cancelled',
    'Completed'
  )),
  cancellation_requested boolean not null default false,
  cancellation_reason text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_trip_total_guests check (adults + children >= 1 and adults + children <= 50),
  -- Supports composite FKs ensuring child rows can never belong to a different user or destination
  unique (id, user_id),
  unique (id, user_id, destination_id)
);

create index if not exists idx_trip_requests_user_created on public.trip_requests (user_id, created_at desc);
create index if not exists idx_trip_requests_status_created on public.trip_requests (status, created_at desc);
create index if not exists idx_trip_requests_destination on public.trip_requests (destination_id);

alter table public.trip_requests enable row level security;
revoke all on table public.trip_requests from public, anon, authenticated;
-- RPC-only booking creation: direct INSERT (and DELETE) are intentionally NOT granted.
-- Bookings are created exclusively via public.create_custom_trip_request().
grant select, update on table public.trip_requests to authenticated;

drop policy if exists "Customers view own trip requests or admins view all" on public.trip_requests;
create policy "Customers view own trip requests or admins view all"
  on public.trip_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

-- Drop legacy customer direct INSERT & UPDATE policies (RPC-only writes)
drop policy if exists "Customers create own pending trip requests" on public.trip_requests;
drop policy if exists "Customers request cancellation on own trip requests" on public.trip_requests;

drop policy if exists "Admins update trip requests" on public.trip_requests;
create policy "Admins update trip requests"
  on public.trip_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 7. Hotel Booking Requests (mandatory for complete_trip & hotel_only)
create table if not exists public.hotel_booking_requests (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  hotel_id text not null references public.hotels (id) on delete restrict,
  room_type_id text not null,
  check_in date not null,
  check_out date not null check (check_out > check_in),
  rooms integer not null default 1 check (rooms >= 1 and rooms <= 20),
  guests integer not null default 1 check (guests >= 1 and guests <= 50),
  estimated_amount numeric(12, 2) not null default 0 check (estimated_amount >= 0),
  provider_confirmation_ref text,
  status text not null default 'Pending' check (status in (
    'Pending',
    'Under Review',
    'Awaiting Confirmation',
    'Confirmed',
    'Cancelled',
    'Completed'
  )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Enforces that child row always belongs to the same user as parent trip_request
  constraint fk_hotel_trip_owner
    foreign key (trip_request_id, user_id)
    references public.trip_requests (id, user_id)
    on delete cascade,
  -- Enforces that selected room_type belongs strictly to selected hotel
  constraint fk_room_belongs_to_hotel
    foreign key (room_type_id, hotel_id)
    references public.hotel_room_types (id, hotel_id)
    on delete restrict
);

create index if not exists idx_hotel_requests_user on public.hotel_booking_requests (user_id);
create index if not exists idx_hotel_requests_status on public.hotel_booking_requests (status);

alter table public.hotel_booking_requests enable row level security;
revoke all on table public.hotel_booking_requests from public, anon, authenticated;
-- RPC-only creation; direct INSERT/DELETE removed so customers cannot add/forge child rows
grant select, update on table public.hotel_booking_requests to authenticated;

drop policy if exists "Customers view own hotel requests or admins view all" on public.hotel_booking_requests;
create policy "Customers view own hotel requests or admins view all"
  on public.hotel_booking_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Customers create own pending hotel requests" on public.hotel_booking_requests;

drop policy if exists "Admins update hotel requests" on public.hotel_booking_requests;
create policy "Admins update hotel requests"
  on public.hotel_booking_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 8. Transportation Requests (optional for complete_trip; primary for transport_only)
create table if not exists public.transport_requests (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  trip_type text not null check (trip_type in ('one_way', 'round_trip')),
  pickup_option text not null default 'designated_point' check (pickup_option in ('home_pickup', 'designated_point')),
  pickup_city text not null check (char_length(trim(pickup_city)) >= 1),
  pickup_location text not null check (char_length(trim(pickup_location)) >= 1),
  destination text not null check (char_length(trim(destination)) >= 1),
  departure_date date not null,
  departure_time text,
  return_date date,
  return_pickup_location text,
  return_destination text,
  return_time text,
  vehicle_type text not null check (vehicle_type in ('Car', 'SUV', 'Bus', 'Tempo Traveller')),
  passengers integer not null check (passengers >= 1 and passengers <= 50),
  special_requests text,
  estimated_amount numeric(12, 2) not null default 0 check (estimated_amount >= 0),
  provider_confirmation_ref text,
  status text not null default 'Pending' check (status in (
    'Pending',
    'Under Review',
    'Awaiting Confirmation',
    'Confirmed',
    'Cancelled',
    'Completed'
  )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Enforces that child row always belongs to the same user as parent trip_request
  constraint fk_transport_trip_owner
    foreign key (trip_request_id, user_id)
    references public.trip_requests (id, user_id)
    on delete cascade,
  constraint chk_round_trip_return_details check (
    trip_type = 'one_way'
    or (
      return_date is not null
      and return_date >= departure_date
      and char_length(trim(coalesce(return_pickup_location, ''))) >= 1
      and char_length(trim(coalesce(return_destination, ''))) >= 1
    )
  )
);

create index if not exists idx_transport_requests_user on public.transport_requests (user_id);
create index if not exists idx_transport_requests_status on public.transport_requests (status);

alter table public.transport_requests enable row level security;
revoke all on table public.transport_requests from public, anon, authenticated;
-- RPC-only creation; direct INSERT/DELETE removed so customers cannot add/forge child rows
grant select, update on table public.transport_requests to authenticated;

drop policy if exists "Customers view own transport requests or admins view all" on public.transport_requests;
create policy "Customers view own transport requests or admins view all"
  on public.transport_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Customers create own pending transport requests" on public.transport_requests;

drop policy if exists "Admins update transport requests" on public.transport_requests;
create policy "Admins update transport requests"
  on public.transport_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 9. Guide Requests (optional for complete_trip; primary for guide_only)
create table if not exists public.guide_requests (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid not null unique,
  user_id uuid not null references auth.users (id) on delete restrict,
  guide_id text not null,
  destination_id text not null references public.destinations (id) on delete restrict,
  guide_language text not null check (char_length(trim(guide_language)) >= 1),
  preferred_activities text,
  start_date date not null,
  end_date date not null check (end_date >= start_date),
  group_size integer not null check (group_size >= 1 and group_size <= 50),
  special_requirements text,
  estimated_amount numeric(12, 2) not null default 0 check (estimated_amount >= 0),
  provider_confirmation_ref text,
  status text not null default 'Pending' check (status in (
    'Pending',
    'Under Review',
    'Awaiting Confirmation',
    'Confirmed',
    'Cancelled',
    'Completed'
  )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Enforces that child row always belongs to same user AND destination as parent trip_request
  constraint fk_guide_trip_owner_dest
    foreign key (trip_request_id, user_id, destination_id)
    references public.trip_requests (id, user_id, destination_id)
    on delete cascade,
  -- Enforces that selected guide strictly serves the chosen destination
  constraint fk_guide_matches_destination
    foreign key (guide_id, destination_id)
    references public.tour_guides (id, destination_id)
    on delete restrict
);

create index if not exists idx_guide_requests_user on public.guide_requests (user_id);
create index if not exists idx_guide_requests_status on public.guide_requests (status);

alter table public.guide_requests enable row level security;
revoke all on table public.guide_requests from public, anon, authenticated;
-- RPC-only creation; direct INSERT/DELETE removed so customers cannot add/forge child rows
grant select, update on table public.guide_requests to authenticated;

drop policy if exists "Customers view own guide requests or admins view all" on public.guide_requests;
create policy "Customers view own guide requests or admins view all"
  on public.guide_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Customers create own pending guide requests" on public.guide_requests;

drop policy if exists "Admins update guide requests" on public.guide_requests;
create policy "Admins update guide requests"
  on public.guide_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- 10. Status Change Audit Trail (records admin identity + timestamp)
create table if not exists public.trip_status_history (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid not null references public.trip_requests (id) on delete cascade,
  service_type text not null default 'trip' check (service_type in ('trip', 'hotel', 'transport', 'guide')),
  previous_status text,
  new_status text not null,
  changed_by uuid not null references auth.users (id) on delete restrict,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_status_history_trip on public.trip_status_history (trip_request_id, created_at desc);

alter table public.trip_status_history enable row level security;
revoke all on table public.trip_status_history from public, anon, authenticated;
grant select, insert on table public.trip_status_history to authenticated;

drop policy if exists "Customers view own history or admins view all" on public.trip_status_history;
create policy "Customers view own history or admins view all"
  on public.trip_status_history for select
  to authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.trip_requests tr
      where tr.id = trip_request_id and tr.user_id = (select auth.uid())
    )
  );

drop policy if exists "Only admins record status history" on public.trip_status_history;
create policy "Only admins record status history"
  on public.trip_status_history for insert
  to authenticated
  with check ((select public.is_admin()) and changed_by = (select auth.uid()));

-- 11. Shared updated_at triggers
drop trigger if exists trg_service_providers_updated_at on public.service_providers;
create trigger trg_service_providers_updated_at before update on public.service_providers
  for each row execute function public.set_updated_at();

drop trigger if exists trg_hotels_updated_at on public.hotels;
create trigger trg_hotels_updated_at before update on public.hotels
  for each row execute function public.set_updated_at();

drop trigger if exists trg_trip_requests_updated_at on public.trip_requests;
create trigger trg_trip_requests_updated_at before update on public.trip_requests
  for each row execute function public.set_updated_at();

drop trigger if exists trg_hotel_requests_updated_at on public.hotel_booking_requests;
create trigger trg_hotel_requests_updated_at before update on public.hotel_booking_requests
  for each row execute function public.set_updated_at();

drop trigger if exists trg_transport_requests_updated_at on public.transport_requests;
create trigger trg_transport_requests_updated_at before update on public.transport_requests
  for each row execute function public.set_updated_at();

drop trigger if exists trg_guide_requests_updated_at on public.guide_requests;
create trigger trg_guide_requests_updated_at before update on public.guide_requests
  for each row execute function public.set_updated_at();

-- 11b. Deferred commit-time integrity triggers (parent AND child tables)
--      Enforces booking_type combinations and hotel destination match even on
--      later UPDATE/DELETE changes (not just INSERT into trip_requests).
--      NOTE: SECURITY INVOKER works cleanly because:
--        - Composite FKs guarantee child.user_id = trip_requests.user_id
--        - Customers have SELECT on their own rows and active catalog rows
--        - Admins have SELECT on all rows via public.is_admin()
--        - Direct customer INSERT/UPDATE/DELETE are revoked (RPC-only writes)
create or replace function public.validate_trip_request_integrity(p_trip_request_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_booking_type text;
  v_destination_id text;
  v_has_hotel boolean;
  v_has_transport boolean;
  v_has_guide boolean;
  v_hotel_dest text;
begin
  if p_trip_request_id is null then
    return;
  end if;

  select booking_type, destination_id
    into v_booking_type, v_destination_id
  from public.trip_requests
  where id = p_trip_request_id;

  -- Parent row was cascade-deleted; nothing left to validate.
  if v_booking_type is null then
    return;
  end if;

  select exists (select 1 from public.hotel_booking_requests where trip_request_id = p_trip_request_id)
    into v_has_hotel;
  select exists (select 1 from public.transport_requests where trip_request_id = p_trip_request_id)
    into v_has_transport;
  select exists (select 1 from public.guide_requests where trip_request_id = p_trip_request_id)
    into v_has_guide;

  if v_booking_type = 'complete_trip' and not v_has_hotel then
    raise exception 'Hotel booking is mandatory for complete_trip requests.';
  elsif v_booking_type = 'hotel_only' and (not v_has_hotel or v_has_transport or v_has_guide) then
    raise exception 'hotel_only requests must include only hotel details.';
  elsif v_booking_type = 'transport_only' and (v_has_hotel or not v_has_transport or v_has_guide) then
    raise exception 'transport_only requests must include only transport details.';
  elsif v_booking_type = 'guide_only' and (v_has_hotel or v_has_transport or not v_has_guide) then
    raise exception 'guide_only requests must include only guide details.';
  end if;

  if v_has_hotel then
    select h.destination_id into v_hotel_dest
    from public.hotel_booking_requests hbr
    join public.hotels h on h.id = hbr.hotel_id
    where hbr.trip_request_id = p_trip_request_id;

    -- Guard with IS NOT NULL to avoid false failures if a non-admin session commits
    -- while an admin concurrently deactivates the hotel after RPC validation passed.
    if v_hotel_dest is not null and v_hotel_dest <> v_destination_id then
      raise exception 'Selected hotel must belong to the trip destination.';
    end if;
  end if;
end;
$$;

revoke execute on function public.validate_trip_request_integrity(uuid) from public, anon;
grant execute on function public.validate_trip_request_integrity(uuid) to authenticated;

create or replace function public.enforce_trip_request_components()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform public.validate_trip_request_integrity(new.id);
  return null;
end;
$$;

drop trigger if exists trg_enforce_trip_components on public.trip_requests;
create constraint trigger trg_enforce_trip_components
  after insert or update of booking_type, destination_id on public.trip_requests
  deferrable initially deferred
  for each row execute function public.enforce_trip_request_components();

create or replace function public.enforce_child_trip_request_components()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.validate_trip_request_integrity(old.trip_request_id);
  elsif tg_op = 'INSERT' then
    perform public.validate_trip_request_integrity(new.trip_request_id);
  elsif tg_op = 'UPDATE' then
    if old.trip_request_id is distinct from new.trip_request_id then
      perform public.validate_trip_request_integrity(old.trip_request_id);
    end if;
    perform public.validate_trip_request_integrity(new.trip_request_id);
  end if;
  return null;
end;
$$;

drop trigger if exists trg_enforce_hotel_components on public.hotel_booking_requests;
create constraint trigger trg_enforce_hotel_components
  after insert or delete or update of trip_request_id, hotel_id on public.hotel_booking_requests
  deferrable initially deferred
  for each row execute function public.enforce_child_trip_request_components();

drop trigger if exists trg_enforce_transport_components on public.transport_requests;
create constraint trigger trg_enforce_transport_components
  after insert or delete or update of trip_request_id on public.transport_requests
  deferrable initially deferred
  for each row execute function public.enforce_child_trip_request_components();

drop trigger if exists trg_enforce_guide_components on public.guide_requests;
create constraint trigger trg_enforce_guide_components
  after insert or delete or update of trip_request_id on public.guide_requests
  deferrable initially deferred
  for each row execute function public.enforce_child_trip_request_components();

-- 12. ATOMIC RPC-ONLY BOOKING SUBMISSION
--     NOTE: Intentionally SECURITY DEFINER because direct INSERT privileges on
--     trip_requests, hotel_booking_requests, transport_requests, and guide_requests
--     are REVOKED from authenticated/anon/public (prevents bypassing validation or
--     forging estimated_total/child rows via direct REST calls).
--     Safety guarantees:
--       - set search_path = ''
--       - Explicit auth.uid() verification; user_id always forced to caller's auth.uid()
--       - Forces status='Pending', payment_status='unpaid', confirmed_total=NULL,
--         cancellation_requested=false, admin_notes=NULL, provider_confirmation_ref=NULL
--       - Validates destination, active catalog items, room capacity, dates, transport,
--         guide destination match, and exact booking_type combinations server-side
--       - Computes all estimated totals server-side (never trusts client prices)
--       - Zero dynamic SQL; REVOKE from public, anon; GRANT to authenticated only.
create or replace function public.create_custom_trip_request(
  p_booking_type text,
  p_destination_id text,
  p_start_date date,
  p_end_date date,
  p_adults integer,
  p_children integer default 0,
  p_travel_preferences text default null,
  p_special_requirements text default null,
  p_hotel jsonb default null,
  p_transport jsonb default null,
  p_guide jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_trip_id uuid;
  v_ref text;
  v_dest_active boolean;
  v_total_guests integer;
  v_has_hotel boolean;
  v_has_transport boolean;
  v_has_guide boolean;
  -- hotel vars
  v_hotel_id text;
  v_room_type_id text;
  v_check_in_text text;
  v_check_out_text text;
  v_rooms_text text;
  v_check_in date;
  v_check_out date;
  v_rooms integer;
  v_room_price numeric(12, 2);
  v_room_max_occ integer;
  v_nights integer;
  v_hotel_est numeric(12, 2) := 0;
  -- transport vars
  v_trip_type text;
  v_pickup_option text;
  v_pickup_city text;
  v_pickup_location text;
  v_transport_dest text;
  v_dep_date_text text;
  v_ret_date_text text;
  v_dep_date date;
  v_ret_date date;
  v_ret_pickup text;
  v_ret_dest text;
  v_vehicle text;
  v_pax_text text;
  v_passengers integer;
  v_base_vehicle numeric(12, 2);
  v_transport_est numeric(12, 2) := 0;
  -- guide vars
  v_guide_id text;
  v_g_start_text text;
  v_g_end_text text;
  v_g_start date;
  v_g_end date;
  v_guide_group_text text;
  v_guide_group integer;
  v_guide_lang text;
  v_guide_rate numeric(12, 2);
  v_guide_days integer;
  v_guide_est numeric(12, 2) := 0;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required to submit a booking request.';
  end if;

  if p_booking_type is null or p_booking_type not in ('complete_trip', 'hotel_only', 'transport_only', 'guide_only') then
    raise exception 'Invalid booking type.';
  end if;

  if p_destination_id is null or char_length(trim(p_destination_id)) = 0 then
    raise exception 'Please select a valid destination.';
  end if;

  select d.is_active into v_dest_active
  from public.destinations d
  where d.id = p_destination_id;

  if coalesce(v_dest_active, false) is false then
    raise exception 'Selected destination is not available.';
  end if;

  if p_start_date is null or p_end_date is null then
    raise exception 'Travel start and end dates are required.';
  end if;

  if p_start_date < current_date then
    raise exception 'Start date cannot be in the past.';
  end if;

  if p_booking_type in ('complete_trip', 'hotel_only') and p_end_date <= p_start_date then
    raise exception 'End date must be after start date for hotel bookings.';
  elsif p_end_date < p_start_date then
    raise exception 'End date cannot be before start date.';
  end if;

  if p_adults is null or p_adults < 1 or p_adults > 50 then
    raise exception 'Adults count must be between 1 and 50.';
  end if;

  if coalesce(p_children, 0) < 0 or coalesce(p_children, 0) > 50 then
    raise exception 'Children count must be between 0 and 50.';
  end if;

  v_total_guests := p_adults + coalesce(p_children, 0);
  if v_total_guests < 1 or v_total_guests > 50 then
    raise exception 'Total travelers must be between 1 and 50.';
  end if;

  -- Reject malformed JSON payloads (must be NULL or JSON object)
  if p_hotel is not null and jsonb_typeof(p_hotel) not in ('object', 'null') then
    raise exception 'Invalid hotel payload format.';
  end if;
  if p_transport is not null and jsonb_typeof(p_transport) not in ('object', 'null') then
    raise exception 'Invalid transport payload format.';
  end if;
  if p_guide is not null and jsonb_typeof(p_guide) not in ('object', 'null') then
    raise exception 'Invalid guide payload format.';
  end if;

  v_has_hotel := (p_hotel is not null and jsonb_typeof(p_hotel) = 'object');
  v_has_transport := (p_transport is not null and jsonb_typeof(p_transport) = 'object');
  v_has_guide := (p_guide is not null and jsonb_typeof(p_guide) = 'object');

  -- Strict booking-type combination enforcement
  if p_booking_type = 'complete_trip' and not v_has_hotel then
    raise exception 'Hotel selection is mandatory for complete trip packages.';
  elsif p_booking_type = 'hotel_only' then
    if not v_has_hotel then
      raise exception 'Hotel details are required for hotel_only requests.';
    end if;
    if v_has_transport or v_has_guide then
      raise exception 'hotel_only requests cannot include transportation or tour guide selections.';
    end if;
  elsif p_booking_type = 'transport_only' then
    if not v_has_transport then
      raise exception 'Transportation details are required for transport_only requests.';
    end if;
    if v_has_hotel or v_has_guide then
      raise exception 'transport_only requests cannot include hotel or tour guide selections.';
    end if;
  elsif p_booking_type = 'guide_only' then
    if not v_has_guide then
      raise exception 'Tour guide details are required for guide_only requests.';
    end if;
    if v_has_hotel or v_has_transport then
      raise exception 'guide_only requests cannot include hotel or transportation selections.';
    end if;
  end if;

  -- Generate unique booking reference
  v_ref := 'SHK-REQ-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  -- -----------------------------------------------------------------
  -- Validate & price HOTEL from database catalog (never trust client price)
  -- -----------------------------------------------------------------
  if v_has_hotel then
    v_hotel_id := nullif(trim(coalesce(p_hotel->>'hotel_id', '')), '');
    v_room_type_id := nullif(trim(coalesce(p_hotel->>'room_type_id', '')), '');
    v_check_in_text := nullif(trim(coalesce(p_hotel->>'check_in', '')), '');
    v_check_out_text := nullif(trim(coalesce(p_hotel->>'check_out', '')), '');
    v_rooms_text := nullif(trim(coalesce(p_hotel->>'rooms', '')), '');

    if v_hotel_id is null or v_room_type_id is null then
      raise exception 'Hotel and room type selection are required.';
    end if;

    if v_check_in_text is null or v_check_out_text is null
       or v_check_in_text !~ '^\d{4}-\d{2}-\d{2}$'
       or v_check_out_text !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'Valid hotel check-in and check-out dates (YYYY-MM-DD) are required.';
    end if;

    v_check_in := v_check_in_text::date;
    v_check_out := v_check_out_text::date;

    if v_check_in < current_date then
      raise exception 'Hotel check-in date cannot be in the past.';
    end if;
    if v_check_out <= v_check_in then
      raise exception 'Hotel check-out date must be after check-in date.';
    end if;
    if v_check_in <> p_start_date or v_check_out <> p_end_date then
      raise exception 'Hotel check-in and check-out dates must match your selected travel dates.';
    end if;

    if v_rooms_text is null or v_rooms_text !~ '^\d{1,2}$' then
      raise exception 'Number of rooms must be a valid positive whole number.';
    end if;
    v_rooms := v_rooms_text::integer;
    if v_rooms < 1 or v_rooms > 20 then
      raise exception 'Number of rooms must be between 1 and 20.';
    end if;

    -- Verify hotel belongs to destination, room belongs to hotel, and both are active
    select rt.estimated_price_per_night, rt.max_occupancy
      into v_room_price, v_room_max_occ
    from public.hotel_room_types rt
    join public.hotels h on h.id = rt.hotel_id
    where rt.id = v_room_type_id
      and rt.hotel_id = v_hotel_id
      and h.destination_id = p_destination_id
      and rt.status = 'active'
      and h.status = 'active';

    if v_room_price is null then
      raise exception 'Selected hotel/room is unavailable or does not match the chosen destination.';
    end if;

    if v_total_guests > (v_room_max_occ * v_rooms) then
      raise exception 'Selected room quantity (% room(s) × max % guests) cannot accommodate % travelers. Please add more rooms or choose a larger room type.',
        v_rooms, v_room_max_occ, v_total_guests;
    end if;

    v_nights := v_check_out - v_check_in;
    v_hotel_est := v_room_price * v_rooms * v_nights;
  end if;

  -- -----------------------------------------------------------------
  -- Validate & estimate TRANSPORTATION
  -- -----------------------------------------------------------------
  if v_has_transport then
    v_trip_type := nullif(trim(coalesce(p_transport->>'trip_type', '')), '');
    v_pickup_option := coalesce(nullif(trim(coalesce(p_transport->>'pickup_option', '')), ''), 'designated_point');
    v_pickup_city := left(trim(coalesce(p_transport->>'pickup_city', '')), 200);
    v_pickup_location := left(trim(coalesce(p_transport->>'pickup_location', '')), 200);
    v_transport_dest := left(trim(coalesce(p_transport->>'destination', '')), 200);
    v_dep_date_text := nullif(trim(coalesce(p_transport->>'departure_date', '')), '');
    v_vehicle := nullif(trim(coalesce(p_transport->>'vehicle_type', '')), '');
    v_pax_text := nullif(trim(coalesce(p_transport->>'passengers', '')), '');

    if v_trip_type is null or v_trip_type not in ('one_way', 'round_trip') then
      raise exception 'Invalid transportation trip type.';
    end if;
    if v_pickup_option not in ('home_pickup', 'designated_point') then
      raise exception 'Invalid pickup option.';
    end if;
    if char_length(v_pickup_city) = 0 or char_length(v_pickup_location) = 0 or char_length(v_transport_dest) = 0 then
      raise exception 'Pickup city, pickup location, and destination are required for transportation.';
    end if;
    if v_dep_date_text is null or v_dep_date_text !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'A valid departure date (YYYY-MM-DD) is required.';
    end if;
    v_dep_date := v_dep_date_text::date;
    if v_dep_date < current_date then
      raise exception 'Departure date cannot be in the past.';
    end if;

    if v_pax_text is null then
      v_passengers := v_total_guests;
    elsif v_pax_text !~ '^\d{1,2}$' then
      raise exception 'Passenger count must be a valid positive whole number.';
    else
      v_passengers := v_pax_text::integer;
    end if;
    if v_passengers < 1 or v_passengers > 50 then
      raise exception 'Passenger count must be between 1 and 50.';
    end if;

    if v_trip_type = 'round_trip' then
      v_ret_date_text := nullif(trim(coalesce(p_transport->>'return_date', '')), '');
      if v_ret_date_text is null or v_ret_date_text !~ '^\d{4}-\d{2}-\d{2}$' then
        raise exception 'A valid return date (YYYY-MM-DD) is required for round-trip transportation.';
      end if;
      v_ret_date := v_ret_date_text::date;
      if v_ret_date < v_dep_date then
        raise exception 'Round-trip return date must be on or after the departure date.';
      end if;
      v_ret_pickup := left(trim(coalesce(p_transport->>'return_pickup_location', '')), 200);
      v_ret_dest := left(trim(coalesce(p_transport->>'return_destination', '')), 200);
      if char_length(v_ret_pickup) = 0 or char_length(v_ret_dest) = 0 then
        raise exception 'Return pickup location and return destination are required for round-trip transportation.';
      end if;
    else
      v_ret_date := null;
      v_ret_pickup := null;
      v_ret_dest := null;
    end if;

    v_base_vehicle := case v_vehicle
      when 'Car' then 3800
      when 'SUV' then 5800
      when 'Tempo Traveller' then 9200
      when 'Bus' then 16500
      else null
    end;
    if v_base_vehicle is null then
      raise exception 'Invalid vehicle category.';
    end if;

    v_transport_est := case when v_trip_type = 'round_trip' then v_base_vehicle * 2 else v_base_vehicle end;
    if v_pickup_option = 'home_pickup' then
      v_transport_est := v_transport_est + 500;
    end if;
  end if;

  -- -----------------------------------------------------------------
  -- Validate & price TOUR GUIDE from database catalog
  -- -----------------------------------------------------------------
  if v_has_guide then
    v_guide_id := nullif(trim(coalesce(p_guide->>'guide_id', '')), '');
    v_g_start_text := nullif(trim(coalesce(p_guide->>'start_date', '')), '');
    v_g_end_text := nullif(trim(coalesce(p_guide->>'end_date', '')), '');
    v_guide_group_text := nullif(trim(coalesce(p_guide->>'group_size', '')), '');
    v_guide_lang := left(trim(coalesce(p_guide->>'guide_language', '')), 60);

    if v_guide_id is null then
      raise exception 'Please select a tour guide.';
    end if;
    if char_length(v_guide_lang) = 0 then
      v_guide_lang := 'Hindi';
    end if;
    if v_g_start_text is null or v_g_end_text is null
       or v_g_start_text !~ '^\d{4}-\d{2}-\d{2}$'
       or v_g_end_text !~ '^\d{4}-\d{2}-\d{2}$' then
      raise exception 'Valid tour guide start and end dates (YYYY-MM-DD) are required.';
    end if;
    v_g_start := v_g_start_text::date;
    v_g_end := v_g_end_text::date;

    if v_g_start < current_date then
      raise exception 'Tour guide start date cannot be in the past.';
    end if;
    if v_g_end < v_g_start then
      raise exception 'Tour guide end date cannot be before start date.';
    end if;
    if p_booking_type = 'complete_trip' and (v_g_start < p_start_date or v_g_end > p_end_date) then
      raise exception 'Tour guide dates must fall within your selected trip dates.';
    end if;

    if v_guide_group_text is null then
      v_guide_group := v_total_guests;
    elsif v_guide_group_text !~ '^\d{1,2}$' then
      raise exception 'Guide group size must be a valid positive whole number.';
    else
      v_guide_group := v_guide_group_text::integer;
    end if;
    if v_guide_group < 1 or v_guide_group > 50 then
      raise exception 'Guide group size must be between 1 and 50.';
    end if;

    -- Verify guide belongs to destination and is active
    select g.estimated_daily_rate into v_guide_rate
    from public.tour_guides g
    where g.id = v_guide_id
      and g.destination_id = p_destination_id
      and g.status = 'active';

    if v_guide_rate is null then
      raise exception 'Selected tour guide is unavailable or does not serve the chosen destination.';
    end if;

    v_guide_days := (v_g_end - v_g_start) + 1;
    v_guide_est := v_guide_rate * v_guide_days;
  end if;

  -- Insert master trip_request
  insert into public.trip_requests (
    booking_reference, user_id, destination_id, booking_type,
    start_date, end_date, adults, children,
    travel_preferences, special_requirements,
    estimated_total, currency, status
  ) values (
    v_ref, v_user_id, p_destination_id, p_booking_type,
    p_start_date, p_end_date, p_adults, coalesce(p_children, 0),
    nullif(left(trim(coalesce(p_travel_preferences, '')), 500), ''),
    nullif(left(trim(coalesce(p_special_requirements, '')), 1000), ''),
    v_hotel_est + v_transport_est + v_guide_est, 'INR', 'Pending'
  )
  returning id into v_trip_id;

  -- Insert hotel request (if included)
  if v_has_hotel then
    insert into public.hotel_booking_requests (
      trip_request_id, user_id, hotel_id, room_type_id,
      check_in, check_out, rooms, guests, estimated_amount, status
    ) values (
      v_trip_id, v_user_id, v_hotel_id, v_room_type_id,
      v_check_in, v_check_out, v_rooms, v_total_guests, v_hotel_est, 'Pending'
    );
  end if;

  -- Insert transport request (if included)
  if v_has_transport then
    insert into public.transport_requests (
      trip_request_id, user_id, trip_type, pickup_option,
      pickup_city, pickup_location, destination, departure_date, departure_time,
      return_date, return_pickup_location, return_destination, return_time,
      vehicle_type, passengers, special_requests, estimated_amount, status
    ) values (
      v_trip_id, v_user_id, v_trip_type, v_pickup_option,
      v_pickup_city, v_pickup_location, v_transport_dest,
      v_dep_date,
      nullif(left(trim(coalesce(p_transport->>'departure_time', '')), 20), ''),
      v_ret_date,
      v_ret_pickup,
      v_ret_dest,
      case when v_trip_type = 'round_trip'
           then nullif(left(trim(coalesce(p_transport->>'return_time', '')), 20), '')
           else null end,
      v_vehicle,
      v_passengers,
      nullif(left(trim(coalesce(p_transport->>'special_requests', '')), 1000), ''),
      v_transport_est,
      'Pending'
    );
  end if;

  -- Insert guide request (if included)
  if v_has_guide then
    insert into public.guide_requests (
      trip_request_id, user_id, guide_id, destination_id,
      guide_language, preferred_activities, start_date, end_date,
      group_size, special_requirements, estimated_amount, status
    ) values (
      v_trip_id, v_user_id, v_guide_id, p_destination_id,
      v_guide_lang,
      nullif(left(trim(coalesce(p_guide->>'preferred_activities', '')), 500), ''),
      v_g_start, v_g_end,
      v_guide_group,
      nullif(left(trim(coalesce(p_guide->>'special_requirements', '')), 1000), ''),
      v_guide_est,
      'Pending'
    );
  end if;

  return jsonb_build_object(
    'id', v_trip_id,
    'booking_reference', v_ref,
    'status', 'Pending',
    'estimated_total', v_hotel_est + v_transport_est + v_guide_est,
    'hotel_estimate', v_hotel_est,
    'transport_estimate', v_transport_est,
    'guide_estimate', v_guide_est
  );
end;
$$;

revoke execute on function public.create_custom_trip_request(
  text, text, date, date, integer, integer, text, text, jsonb, jsonb, jsonb
) from public, anon;
grant execute on function public.create_custom_trip_request(
  text, text, date, date, integer, integer, text, text, jsonb, jsonb, jsonb
) to authenticated;

-- 13. Customer Cancellation Request RPC
--     NOTE: Intentionally SECURITY DEFINER because direct customer UPDATE access on
--     public.trip_requests was removed so customers cannot modify admin-controlled columns
--     (status, confirmed_total, estimated_total, payment_status, booking_reference, etc.).
--     Safety guarantees:
--       - set search_path = ''
--       - Explicit auth.uid() verification + owner match with FOR UPDATE row lock
--       - Updates ONLY cancellation_requested and cancellation_reason
--       - No dynamic SQL; REVOKE from public, anon; GRANT to authenticated only.
create or replace function public.request_trip_cancellation(
  p_trip_request_id uuid,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_owner_id uuid;
  v_status text;
  v_already_requested boolean;
  v_clean_reason text;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required to request cancellation.';
  end if;

  if p_trip_request_id is null then
    raise exception 'Trip request ID is required.';
  end if;

  select user_id, status, cancellation_requested
    into v_owner_id, v_status, v_already_requested
  from public.trip_requests
  where id = p_trip_request_id
  for update;

  if v_owner_id is null or v_owner_id <> v_user_id then
    raise exception 'Trip request not found.';
  end if;

  if v_status not in ('Pending', 'Under Review', 'Awaiting Confirmation', 'Confirmed') then
    raise exception 'Cancellation cannot be requested for a % booking.', v_status;
  end if;

  if coalesce(v_already_requested, false) then
    raise exception 'A cancellation request has already been submitted for this booking.';
  end if;

  v_clean_reason := nullif(left(trim(coalesce(p_reason, '')), 500), '');

  update public.trip_requests
  set
    cancellation_requested = true,
    cancellation_reason = v_clean_reason
  where id = p_trip_request_id
    and user_id = v_user_id;

  return jsonb_build_object(
    'id', p_trip_request_id,
    'cancellation_requested', true,
    'status', v_status
  );
end;
$$;

revoke execute on function public.request_trip_cancellation(uuid, text) from public, anon;
grant execute on function public.request_trip_cancellation(uuid, text) to authenticated;

-- 14. Admin-only status transition RPC (verifies all included services before Confirmed)
create or replace function public.admin_update_trip_status(
  p_trip_request_id uuid,
  p_new_status text,
  p_confirmed_total numeric default null,
  p_note text default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_prev text;
  v_booking_type text;
  v_has_hotel boolean;
  v_has_transport boolean;
  v_has_guide boolean;
  v_unconfirmed integer;
  v_clean_note text;
begin
  if not (select public.is_admin()) then
    raise exception 'Unauthorized: admin role required.';
  end if;

  if p_trip_request_id is null then
    raise exception 'Trip request ID is required.';
  end if;

  if p_new_status is null or p_new_status not in ('Pending', 'Under Review', 'Awaiting Confirmation', 'Confirmed', 'Cancelled', 'Completed') then
    raise exception 'Invalid status.';
  end if;

  if p_confirmed_total is not null and p_confirmed_total < 0 then
    raise exception 'Confirmed total cannot be negative.';
  end if;

  select status, booking_type into v_prev, v_booking_type
  from public.trip_requests
  where id = p_trip_request_id
  for update;

  if v_prev is null then
    raise exception 'Trip request not found.';
  end if;

  if v_prev in ('Cancelled', 'Completed') and p_new_status = 'Confirmed' then
    raise exception 'Cannot confirm a trip request that is already %.', v_prev;
  end if;

  if p_new_status = 'Confirmed' then
    select exists (select 1 from public.hotel_booking_requests where trip_request_id = p_trip_request_id)
      into v_has_hotel;
    select exists (select 1 from public.transport_requests where trip_request_id = p_trip_request_id)
      into v_has_transport;
    select exists (select 1 from public.guide_requests where trip_request_id = p_trip_request_id)
      into v_has_guide;

    if v_booking_type in ('complete_trip', 'hotel_only') and not v_has_hotel then
      raise exception 'Cannot confirm booking: mandatory hotel request is missing.';
    end if;
    if v_booking_type = 'transport_only' and not v_has_transport then
      raise exception 'Cannot confirm booking: transport request is missing.';
    end if;
    if v_booking_type = 'guide_only' and not v_has_guide then
      raise exception 'Cannot confirm booking: guide request is missing.';
    end if;

    select count(*) into v_unconfirmed
    from (
      select status from public.hotel_booking_requests where trip_request_id = p_trip_request_id and status <> 'Confirmed'
      union all
      select status from public.transport_requests where trip_request_id = p_trip_request_id and status <> 'Confirmed'
      union all
      select status from public.guide_requests where trip_request_id = p_trip_request_id and status <> 'Confirmed'
    ) s;
    if v_unconfirmed > 0 then
      raise exception 'Cannot confirm trip until every included hotel, transport, and guide request is marked Confirmed.';
    end if;
  end if;

  v_clean_note := nullif(left(trim(coalesce(p_note, '')), 1000), '');

  update public.trip_requests
  set
    status = p_new_status,
    confirmed_total = coalesce(p_confirmed_total, confirmed_total),
    admin_notes = coalesce(v_clean_note, admin_notes)
  where id = p_trip_request_id;

  insert into public.trip_status_history (trip_request_id, service_type, previous_status, new_status, changed_by, note)
  values (p_trip_request_id, 'trip', v_prev, p_new_status, (select auth.uid()), v_clean_note);
end;
$$;

revoke execute on function public.admin_update_trip_status(uuid, text, numeric, text) from public, anon;
grant execute on function public.admin_update_trip_status(uuid, text, numeric, text) to authenticated;

notify pgrst, 'reload schema';
COMMIT;

-- =====================================================================
-- ROLLBACK STRATEGY (run ONLY if reverting this entire new feature):
--   drop function if exists public.admin_update_trip_status(uuid, text, numeric, text);
--   drop function if exists public.request_trip_cancellation(uuid, text);
--   drop function if exists public.create_custom_trip_request(
--     text, text, date, date, integer, integer, text, text, jsonb, jsonb, jsonb
--   );
--   drop trigger if exists trg_enforce_guide_components on public.guide_requests;
--   drop trigger if exists trg_enforce_transport_components on public.transport_requests;
--   drop trigger if exists trg_enforce_hotel_components on public.hotel_booking_requests;
--   drop trigger if exists trg_enforce_trip_components on public.trip_requests;
--   drop function if exists public.enforce_child_trip_request_components();
--   drop function if exists public.enforce_trip_request_components();
--   drop function if exists public.validate_trip_request_integrity(uuid);
--   drop table if exists public.trip_status_history;
--   drop table if exists public.guide_requests;
--   drop table if exists public.transport_requests;
--   drop table if exists public.hotel_booking_requests;
--   drop table if exists public.trip_requests;
--   drop table if exists public.tour_guides;
--   drop table if exists public.hotel_room_types;
--   drop table if exists public.hotels;
--   drop table if exists public.destinations;
--   drop table if exists public.service_providers;
--   drop function if exists public.is_admin();
--   notify pgrst, 'reload schema';
-- (Never drops public.set_updated_at() — legacy tables depend on it!)
-- (Never affects profiles, legacy bookings, wishlists, or enquiries!)
-- =====================================================================

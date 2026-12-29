-- Minimal, non-destructive migration for passwordless Email + Mobile OTP authentication
-- Apply in Supabase Dashboard -> SQL Editor (project: shikhar-himalayan-tours)

-- 1. Allow phone-only OTP users to have a nullable email in public.profiles
alter table public.profiles
  alter column email drop not null;

-- 1b. Clean up any empty-string placeholders created before email was nullable
update public.profiles
set email = null
where email is not null and trim(email) = '';

-- 2. Track whether a user has completed initial onboarding
alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false;

-- 3. Safely mark existing accounts with a saved name as onboarded
--    so legacy password-based users are not prompted repeatedly.
update public.profiles
set onboarding_completed = true
where onboarding_completed = false
  and full_name is not null
  and char_length(trim(full_name)) >= 1;

-- 4. Keep RLS strictly intact (users can only read/insert/update their own profile row)
--    Existing policies in create_shikhar_backend_schema already enforce:
--      (select auth.uid()) = id for select, insert, and update.
--    No destructive changes to bookings, wishlists, enquiries, or auth.users.

-- 5. Reload PostgREST schema cache so the API recognizes the updated columns immediately
notify pgrst, 'reload schema';

-- =====================================================================
-- ROLLBACK STRATEGY (run ONLY if you need to revert this migration):
--   -- Do NOT set email NOT NULL if any phone-only rows have email IS NULL.
--   -- To revert onboarding_completed only:
--   alter table public.profiles drop column if exists onboarding_completed;
--   notify pgrst, 'reload schema';
-- =====================================================================

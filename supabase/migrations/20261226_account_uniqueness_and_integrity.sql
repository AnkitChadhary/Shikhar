-- Non-destructive account integrity verification & helper queries
-- Run in Supabase Dashboard -> SQL Editor (project: shikhar-himalayan-tours)
--
-- IMPORTANT DESIGN RULES:
-- 1. auth.users is the authoritative source of verified email & phone identities.
--    Supabase Auth enforces uniqueness across verified email and phone identities.
-- 2. public.profiles.id is the PRIMARY KEY referencing auth.users(id) ON DELETE CASCADE,
--    guaranteeing strictly ONE profile row per authenticated user.
-- 3. Do NOT add UNIQUE indexes on public.profiles.email or public.profiles.phone,
--    because those columns hold nullable/unverified contact preferences (e.g., family contact).
-- 4. Never automatically merge or delete separate existing auth.users accounts.

-- (A) Check for duplicate profile rows (expected: 0 rows)
SELECT id, COUNT(*) AS row_count
FROM public.profiles
GROUP BY id
HAVING COUNT(*) > 1;

-- (B) Check for orphaned bookings linked to a missing auth.users ID (expected: 0 rows)
SELECT b.booking_ref, b.user_id
FROM public.bookings b
LEFT JOIN auth.users u ON u.id = b.user_id
WHERE b.user_id IS NOT NULL AND u.id IS NULL;

-- (C) Audit potential separate email-only vs phone-only accounts sharing contact info
--     (For manual admin review ONLY — do NOT auto-merge without verified ownership of BOTH.)
SELECT
  p_email.id AS email_user_id,
  p_email.email AS email_address,
  p_email.phone AS unverified_phone_pref,
  p_phone.id AS phone_user_id,
  p_phone.phone AS verified_phone_match
FROM public.profiles p_email
JOIN public.profiles p_phone
  ON p_email.id <> p_phone.id
  AND p_email.phone IS NOT NULL
  AND p_email.phone = p_phone.phone;

-- (D) Reload PostgREST schema cache (safe no-op if already fresh)
NOTIFY pgrst, 'reload schema';

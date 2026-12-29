-- =====================================================================
-- SHIKHAR — Read-Only Database & RLS Audit Script
-- Run in: Supabase Dashboard -> SQL Editor (project: shikhar-himalayan-tours)
-- Safe: Contains ONLY SELECT statements (zero writes, zero schema changes).
-- =====================================================================

-- 1. Inspect columns, data types, nullability, and defaults for core tables
SELECT table_name, ordinal_position, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'bookings', 'wishlists', 'trip_enquiries', 'contact_enquiries', 'newsletter_subscribers')
ORDER BY table_name, ordinal_position;

-- 2. Inspect primary keys, unique constraints, and foreign keys
SELECT
  tc.table_name,
  tc.constraint_name,
  tc.constraint_type,
  kcu.column_name,
  ccu.table_schema AS foreign_table_schema,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage ccu
  ON tc.constraint_name = ccu.constraint_name
  AND tc.table_schema = ccu.table_schema
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('profiles', 'bookings', 'wishlists', 'trip_enquiries', 'contact_enquiries')
ORDER BY tc.table_name, tc.constraint_type, tc.constraint_name;

-- 3. Inspect whether RLS is enabled on every public table
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 4. Inspect all RLS policies on public tables
SELECT tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 5. Inspect grants for anon and authenticated roles
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

-- 6. Check auth.users summary (counts only — no sensitive tokens)
SELECT
  COUNT(*) AS total_auth_users,
  COUNT(*) FILTER (WHERE email IS NOT NULL AND email_confirmed_at IS NOT NULL) AS verified_email_users,
  COUNT(*) FILTER (WHERE phone IS NOT NULL AND phone_confirmed_at IS NOT NULL) AS verified_phone_users,
  COUNT(*) FILTER (WHERE email IS NOT NULL AND phone IS NOT NULL) AS linked_both_users
FROM auth.users;

-- 7. Check for auth.users missing a profile row
SELECT u.id, u.email IS NOT NULL AS has_email, u.phone IS NOT NULL AS has_phone, u.created_at
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL;

-- 8. Check for duplicate profile rows (should always return 0 rows because id is PK)
SELECT id, COUNT(*) AS row_count
FROM public.profiles
GROUP BY id
HAVING COUNT(*) > 1;

-- 9. Check for empty-string emails or onboarding status summary
SELECT
  COUNT(*) AS total_profiles,
  COUNT(*) FILTER (WHERE email = '') AS empty_string_emails,
  COUNT(*) FILTER (WHERE email IS NULL) AS null_emails,
  COUNT(*) FILTER (WHERE phone IS NOT NULL) AS profiles_with_phone
FROM public.profiles;

-- 10. Check for conflicting unverified/duplicate emails or phones inside public.profiles
SELECT 'duplicate_profile_email' AS conflict_type, lower(trim(email)) AS identifier, COUNT(*) AS cnt
FROM public.profiles
WHERE email IS NOT NULL AND trim(email) <> ''
GROUP BY lower(trim(email))
HAVING COUNT(*) > 1
UNION ALL
SELECT 'duplicate_profile_phone' AS conflict_type, trim(phone) AS identifier, COUNT(*) AS cnt
FROM public.profiles
WHERE phone IS NOT NULL AND trim(phone) <> ''
GROUP BY trim(phone)
HAVING COUNT(*) > 1;

-- 11. Check for separate email-only vs phone-only auth accounts sharing contact data
SELECT
  p1.id AS user_a_id,
  u1.email IS NOT NULL AS user_a_has_auth_email,
  u1.phone IS NOT NULL AS user_a_has_auth_phone,
  p2.id AS user_b_id,
  u2.email IS NOT NULL AS user_b_has_auth_email,
  u2.phone IS NOT NULL AS user_b_has_auth_phone,
  CASE
    WHEN p1.phone IS NOT NULL AND p1.phone = p2.phone THEN 'matching_phone'
    WHEN p1.email IS NOT NULL AND trim(p1.email) <> '' AND lower(p1.email) = lower(p2.email) THEN 'matching_email'
  END AS match_reason
FROM public.profiles p1
JOIN public.profiles p2 ON p1.id < p2.id
JOIN auth.users u1 ON u1.id = p1.id
JOIN auth.users u2 ON u2.id = p2.id
WHERE (p1.phone IS NOT NULL AND p1.phone = p2.phone)
   OR (p1.email IS NOT NULL AND trim(p1.email) <> '' AND lower(p1.email) = lower(p2.email));

-- 12. Check for orphaned bookings or wishlists referencing missing auth.users
SELECT 'bookings' AS table_name, COUNT(*) AS orphan_count
FROM public.bookings b
LEFT JOIN auth.users u ON u.id = b.user_id
WHERE b.user_id IS NOT NULL AND u.id IS NULL
UNION ALL
SELECT 'wishlists' AS table_name, COUNT(*) AS orphan_count
FROM public.wishlists w
LEFT JOIN auth.users u ON u.id = w.user_id
WHERE u.id IS NULL;

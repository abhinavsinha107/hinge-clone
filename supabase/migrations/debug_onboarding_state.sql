-- Debug script to check onboarding state and troubleshoot issues

-- 1. Check if onboarding_progress table exists
SELECT
    'onboarding_progress table exists' as check_name,
    EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'onboarding_progress'
    ) as result;

-- 2. Check if RLS is enabled on relevant tables
SELECT
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('profiles', 'profile_pronouns', 'profile_photos', 'profile_interests', 'onboarding_progress')
ORDER BY tablename;

-- 3. Check RLS policies on profile_pronouns
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'profile_pronouns'
ORDER BY policyname;

-- 4. Check if authenticated role has necessary permissions
SELECT
    table_name,
    privilege_type
FROM information_schema.table_privileges
WHERE grantee = 'authenticated'
AND table_schema = 'public'
AND table_name IN ('profile_pronouns', 'profile_photos', 'profile_interests', 'onboarding_progress')
ORDER BY table_name, privilege_type;

-- 5. Check if functions exist
SELECT
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_name IN (
    'update_onboarding_progress',
    'get_onboarding_progress',
    'complete_onboarding',
    'clear_onboarding_progress'
)
ORDER BY routine_name;

-- 6. Test user data (replace with actual user ID)
-- Get current user ID
SELECT auth.uid() as current_user_id;

-- Check if user has profile
SELECT
    id,
    first_name,
    created_at,
    updated_at
FROM profiles
WHERE id = auth.uid();

-- Check onboarding progress
SELECT * FROM onboarding_progress WHERE user_id = auth.uid();

-- Check profile_pronouns
SELECT * FROM profile_pronouns WHERE profile_id = auth.uid();

-- Check profile_photos
SELECT * FROM profile_photos WHERE profile_id = auth.uid() ORDER BY photo_order;

-- Check profile_interests
SELECT * FROM profile_interests WHERE profile_id = auth.uid();

-- 7. Test the functions
-- Test getting onboarding progress
SELECT * FROM get_onboarding_progress();

-- 8. Check for any errors in the pronouns table structure
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'profile_pronouns'
ORDER BY ordinal_position;

-- 9. Check foreign key constraints
SELECT
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name IN ('profile_pronouns', 'onboarding_progress')
AND tc.table_schema = 'public';

-- 10. Check if pronouns lookup table exists and has data
SELECT
    'pronouns table exists' as check_name,
    EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'pronouns'
    ) as result;

SELECT * FROM pronouns ORDER BY id LIMIT 10;

-- 11. Try to diagnose the specific error
-- Test if we can insert into profile_pronouns directly
-- DO $$
-- DECLARE
--     v_user_id UUID;
-- BEGIN
--     v_user_id := auth.uid();
--
--     -- Try to insert a test record
--     INSERT INTO profile_pronouns (profile_id, pronoun_id)
--     VALUES (v_user_id, 1)
--     ON CONFLICT DO NOTHING;
--
--     RAISE NOTICE 'Insert test passed for user %', v_user_id;
-- EXCEPTION
--     WHEN OTHERS THEN
--         RAISE NOTICE 'Insert test failed: % - %', SQLSTATE, SQLERRM;
-- END;
-- $$;

-- 12. Check if there's a pronouns column in profiles table (the original error)
SELECT
    'profiles table has pronouns column' as check_name,
    EXISTS (
        SELECT FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'profiles'
        AND column_name = 'pronouns'
    ) as result;

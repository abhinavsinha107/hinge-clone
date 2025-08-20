-- Debug script to check onboarding progress data and RLS issues
-- Run this in Supabase SQL Editor to diagnose the issue

-- 1. Check if the onboarding_progress table exists
SELECT EXISTS (
    SELECT FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name = 'onboarding_progress'
) AS table_exists;

-- 2. Check the structure of the onboarding_progress table
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'onboarding_progress'
ORDER BY ordinal_position;

-- 3. Check if RLS is enabled on the table
SELECT
    relname AS table_name,
    relrowsecurity AS rls_enabled,
    relforcerowsecurity AS rls_forced
FROM pg_class
WHERE relname = 'onboarding_progress';

-- 4. Check RLS policies on onboarding_progress table
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual AS policy_condition,
    with_check AS with_check_condition
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'onboarding_progress';

-- 5. Check all data in onboarding_progress table (as admin, bypasses RLS)
SELECT
    user_id,
    current_step,
    completed_steps,
    started_at,
    last_updated_at,
    completed_at
FROM public.onboarding_progress
ORDER BY last_updated_at DESC;

-- 6. Check data for specific user (replace with actual user_id from logs)
-- From your logs: user_id = 'cc780494-00b4-477b-92e2-519108ec51fa'
SELECT
    user_id,
    current_step,
    completed_steps,
    started_at,
    last_updated_at,
    completed_at
FROM public.onboarding_progress
WHERE user_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

-- 7. Test the get_onboarding_progress function definition
SELECT
    routine_name,
    routine_definition
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_name = 'get_onboarding_progress';

-- 8. Create a test function to check auth context
CREATE OR REPLACE FUNCTION test_auth_context()
RETURNS json
LANGUAGE SQL
SECURITY DEFINER
AS $$
    SELECT json_build_object(
        'auth_uid', auth.uid(),
        'auth_role', auth.role(),
        'auth_jwt', auth.jwt()
    );
$$;

-- 9. Test auth context (run this separately)
SELECT test_auth_context();

-- 10. Test the get_onboarding_progress function with different contexts
-- First, try as the specific user
SET LOCAL "request.jwt.claims" = '{"sub": "cc780494-00b4-477b-92e2-519108ec51fa", "role": "authenticated"}';
SELECT * FROM get_onboarding_progress();

-- Reset context
RESET ALL;

-- 11. Check if there are any triggers that might be affecting the data
SELECT
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
AND event_object_table = 'onboarding_progress';

-- 12. Test direct insert/update (as admin)
-- First, ensure a record exists
INSERT INTO public.onboarding_progress (
    user_id,
    current_step,
    completed_steps,
    started_at,
    last_updated_at
) VALUES (
    'cc780494-00b4-477b-92e2-519108ec51fa',
    1,
    ARRAY['welcome']::text[],
    NOW(),
    NOW()
) ON CONFLICT (user_id)
DO UPDATE SET
    current_step = EXCLUDED.current_step,
    completed_steps = EXCLUDED.completed_steps,
    last_updated_at = EXCLUDED.last_updated_at;

-- 13. Check the data again after manual update
SELECT * FROM public.onboarding_progress
WHERE user_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

-- 14. Test the function again with auth context
SET LOCAL "request.jwt.claims" = '{"sub": "cc780494-00b4-477b-92e2-519108ec51fa", "role": "authenticated"}';
SELECT * FROM get_onboarding_progress();

-- 15. Test update_onboarding_progress function
SELECT update_onboarding_progress(1, ARRAY['welcome']::text[]);

-- 16. If RLS is the issue, temporarily disable it to test (CAREFUL IN PRODUCTION!)
-- ALTER TABLE public.onboarding_progress DISABLE ROW LEVEL SECURITY;
-- Then test your queries again
-- Don't forget to re-enable: ALTER TABLE public.onboarding_progress ENABLE ROW LEVEL SECURITY;

-- 17. Check for any permissions on the functions
SELECT
    routine_name,
    grantee,
    privilege_type
FROM information_schema.routine_privileges
WHERE routine_schema = 'public'
AND routine_name IN ('get_onboarding_progress', 'update_onboarding_progress');

-- 18. Clean up test function
DROP FUNCTION IF EXISTS test_auth_context();

-- Summary: Run sections 1-7 first to understand the current state.
-- Then run sections 8-14 to test auth and data access.
-- Section 16 can help confirm if RLS is the issue.

-- Focused SQL debug script for onboarding progress issue
-- Run each section separately to identify the problem

-- 1. Check if RLS is enabled on onboarding_progress table
SELECT
    tablename,
    relrowsecurity as rls_enabled,
    relforcerowsecurity as rls_forced
FROM pg_tables
JOIN pg_class ON pg_tables.tablename = pg_class.relname
WHERE schemaname = 'public'
AND tablename = 'onboarding_progress';

-- 2. Check RLS policies on onboarding_progress (if any)
SELECT
    policyname,
    permissive,
    roles,
    cmd,
    qual as policy_condition,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'onboarding_progress';

-- 3. Check actual data in onboarding_progress table (bypasses RLS as admin)
SELECT
    user_id,
    current_step,
    completed_steps,
    started_at,
    last_updated_at
FROM public.onboarding_progress
WHERE user_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

-- 4. Test the get_onboarding_progress function WITH auth context
DO $$
DECLARE
    result RECORD;
BEGIN
    -- Set auth context to simulate the user
    PERFORM set_config('request.jwt.claims',
        json_build_object(
            'sub', 'cc780494-00b4-477b-92e2-519108ec51fa',
            'role', 'authenticated'
        )::text,
        true -- is_local = true
    );

    -- Call the function
    FOR result IN SELECT * FROM get_onboarding_progress() LOOP
        RAISE NOTICE 'Function returned: current_step=%, completed_steps=%, started_at=%, last_updated_at=%',
            result.current_step, result.completed_steps, result.started_at, result.last_updated_at;
    END LOOP;

    -- Check if no results
    IF NOT FOUND THEN
        RAISE NOTICE 'Function returned NO RESULTS';
    END IF;
END $$;

-- 5. Check the actual function definition
SELECT
    pg_get_functiondef(oid) as function_definition
FROM pg_proc
WHERE proname = 'get_onboarding_progress'
AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public');

-- 6. Test auth.uid() function directly
SELECT auth.uid() as current_auth_uid;

-- 7. Manual test - what the function SHOULD return
SELECT
    current_step,
    completed_steps,
    started_at,
    last_updated_at
FROM public.onboarding_progress
WHERE user_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

-- 8. Test with explicit auth context using a transaction
BEGIN;
    -- Set the auth context
    SELECT set_config('request.jwt.claims',
        json_build_object(
            'sub', 'cc780494-00b4-477b-92e2-519108ec51fa',
            'role', 'authenticated'
        )::text,
        true
    );

    -- Test auth.uid()
    SELECT auth.uid() as auth_uid_in_transaction;

    -- Test the function
    SELECT * FROM get_onboarding_progress();
ROLLBACK;

-- 9. If RLS is enabled, try temporarily disabling it (CAREFUL!)
-- Only uncomment and run if you confirm RLS is the issue
-- ALTER TABLE public.onboarding_progress DISABLE ROW LEVEL SECURITY;
-- Then test: SELECT * FROM get_onboarding_progress();
-- Don't forget to re-enable: ALTER TABLE public.onboarding_progress ENABLE ROW LEVEL SECURITY;

-- 10. Check if there's data for ANY user
SELECT
    COUNT(*) as total_records,
    COUNT(DISTINCT user_id) as unique_users
FROM public.onboarding_progress;

-- 11. Create a debug version of the function that shows what's happening
CREATE OR REPLACE FUNCTION debug_get_onboarding_progress()
RETURNS TABLE (
    debug_auth_uid UUID,
    debug_row_count INTEGER,
    current_step INTEGER,
    completed_steps TEXT[],
    started_at TIMESTAMP WITH TIME ZONE,
    last_updated_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_auth_uid UUID;
    v_row_count INTEGER;
BEGIN
    -- Get the auth uid
    v_auth_uid := auth.uid();

    -- Count matching rows
    SELECT COUNT(*) INTO v_row_count
    FROM public.onboarding_progress op
    WHERE op.user_id = v_auth_uid;

    -- Return debug info along with data
    RETURN QUERY
    SELECT
        v_auth_uid,
        v_row_count,
        op.current_step,
        op.completed_steps,
        op.started_at,
        op.last_updated_at
    FROM public.onboarding_progress op
    WHERE op.user_id = v_auth_uid;

    -- If no rows found, return debug info only
    IF NOT FOUND THEN
        RETURN QUERY SELECT v_auth_uid, v_row_count, NULL::INTEGER, NULL::TEXT[], NULL::TIMESTAMPTZ, NULL::TIMESTAMPTZ;
    END IF;
END;
$$;

-- Test the debug function
SELECT * FROM debug_get_onboarding_progress();

-- Clean up the debug function when done
-- DROP FUNCTION debug_get_onboarding_progress();

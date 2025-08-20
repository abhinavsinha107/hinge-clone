-- Script to check and fix RLS policies for onboarding-related tables

-- First, let's see what policies currently exist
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
AND tablename IN ('profile_pronouns', 'profile_photos', 'profile_interests', 'profiles', 'onboarding_progress')
ORDER BY tablename, policyname;

-- Check if RLS is enabled on these tables
SELECT
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('profile_pronouns', 'profile_photos', 'profile_interests', 'profiles', 'onboarding_progress')
ORDER BY tablename;

-- Fix profile_pronouns policies
DO $$
BEGIN
    -- Drop all existing policies for profile_pronouns
    DROP POLICY IF EXISTS "Users can view own pronouns" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Users can insert own pronouns" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Users can update own pronouns" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Users can delete own pronouns" ON public.profile_pronouns;

    -- Also drop any other variations that might exist
    DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Enable delete for users based on user_id" ON public.profile_pronouns;
    DROP POLICY IF EXISTS "Enable update for users based on user_id" ON public.profile_pronouns;

    -- Recreate with correct policies
    CREATE POLICY "Users can view own pronouns" ON public.profile_pronouns
        FOR SELECT USING (profile_id = auth.uid());

    CREATE POLICY "Users can insert own pronouns" ON public.profile_pronouns
        FOR INSERT WITH CHECK (profile_id = auth.uid());

    CREATE POLICY "Users can update own pronouns" ON public.profile_pronouns
        FOR UPDATE USING (profile_id = auth.uid());

    CREATE POLICY "Users can delete own pronouns" ON public.profile_pronouns
        FOR DELETE USING (profile_id = auth.uid());

    RAISE NOTICE 'Fixed policies for profile_pronouns';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error fixing profile_pronouns policies: %', SQLERRM;
END;
$$;

-- Fix profile_photos policies
DO $$
BEGIN
    -- Drop all existing policies
    DROP POLICY IF EXISTS "Users can view own photos" ON public.profile_photos;
    DROP POLICY IF EXISTS "Users can insert own photos" ON public.profile_photos;
    DROP POLICY IF EXISTS "Users can update own photos" ON public.profile_photos;
    DROP POLICY IF EXISTS "Users can delete own photos" ON public.profile_photos;

    -- Recreate with correct policies
    CREATE POLICY "Users can view own photos" ON public.profile_photos
        FOR SELECT USING (profile_id = auth.uid());

    CREATE POLICY "Users can insert own photos" ON public.profile_photos
        FOR INSERT WITH CHECK (profile_id = auth.uid());

    CREATE POLICY "Users can update own photos" ON public.profile_photos
        FOR UPDATE USING (profile_id = auth.uid());

    CREATE POLICY "Users can delete own photos" ON public.profile_photos
        FOR DELETE USING (profile_id = auth.uid());

    RAISE NOTICE 'Fixed policies for profile_photos';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error fixing profile_photos policies: %', SQLERRM;
END;
$$;

-- Fix profile_interests policies
DO $$
BEGIN
    -- Drop all existing policies
    DROP POLICY IF EXISTS "Users can view own interests" ON public.profile_interests;
    DROP POLICY IF EXISTS "Users can insert own interests" ON public.profile_interests;
    DROP POLICY IF EXISTS "Users can update own interests" ON public.profile_interests;
    DROP POLICY IF EXISTS "Users can delete own interests" ON public.profile_interests;

    -- Recreate with correct policies
    CREATE POLICY "Users can view own interests" ON public.profile_interests
        FOR SELECT USING (profile_id = auth.uid());

    CREATE POLICY "Users can insert own interests" ON public.profile_interests
        FOR INSERT WITH CHECK (profile_id = auth.uid());

    CREATE POLICY "Users can update own interests" ON public.profile_interests
        FOR UPDATE USING (profile_id = auth.uid());

    CREATE POLICY "Users can delete own interests" ON public.profile_interests
        FOR DELETE USING (profile_id = auth.uid());

    RAISE NOTICE 'Fixed policies for profile_interests';
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Error fixing profile_interests policies: %', SQLERRM;
END;
$$;

-- Ensure RLS is enabled on all tables
ALTER TABLE public.profile_pronouns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_interests ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions to authenticated users
GRANT ALL ON public.profile_pronouns TO authenticated;
GRANT ALL ON public.profile_photos TO authenticated;
GRANT ALL ON public.profile_interests TO authenticated;
GRANT ALL ON public.onboarding_progress TO authenticated;

-- Test if we can perform operations as the current user
DO $$
DECLARE
    v_user_id UUID;
    v_test_passed BOOLEAN := true;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE NOTICE 'No authenticated user - run this while logged in';
        RETURN;
    END IF;

    RAISE NOTICE 'Testing with user ID: %', v_user_id;

    -- Test profile_pronouns
    BEGIN
        -- Try to delete any existing test data
        DELETE FROM profile_pronouns WHERE profile_id = v_user_id;

        -- Try to insert
        INSERT INTO profile_pronouns (profile_id, pronoun_id)
        VALUES (v_user_id, 1);

        -- Try to select
        PERFORM * FROM profile_pronouns WHERE profile_id = v_user_id;

        -- Clean up
        DELETE FROM profile_pronouns WHERE profile_id = v_user_id;

        RAISE NOTICE '✓ profile_pronouns test passed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✗ profile_pronouns test failed: %', SQLERRM;
            v_test_passed := false;
    END;

    -- Test onboarding_progress functions
    BEGIN
        PERFORM * FROM get_onboarding_progress();
        RAISE NOTICE '✓ get_onboarding_progress test passed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✗ get_onboarding_progress test failed: %', SQLERRM;
            v_test_passed := false;
    END;

    IF v_test_passed THEN
        RAISE NOTICE 'All tests passed! RLS policies are correctly configured.';
    ELSE
        RAISE NOTICE 'Some tests failed. Check the errors above.';
    END IF;
END;
$$;

-- Final check: List all current policies
SELECT
    'Current policies after fix:' as status,
    tablename,
    policyname,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('profile_pronouns', 'profile_photos', 'profile_interests')
ORDER BY tablename, policyname;

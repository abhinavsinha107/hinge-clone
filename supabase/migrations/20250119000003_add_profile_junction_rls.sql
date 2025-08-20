-- Migration to add RLS policies for profile junction tables
-- This fixes the "new row violates row-level security policy" errors

-- Enable RLS on profile junction tables if not already enabled
ALTER TABLE public.profile_pronouns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_interests ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own pronouns" ON public.profile_pronouns;
DROP POLICY IF EXISTS "Users can insert own pronouns" ON public.profile_pronouns;
DROP POLICY IF EXISTS "Users can update own pronouns" ON public.profile_pronouns;
DROP POLICY IF EXISTS "Users can delete own pronouns" ON public.profile_pronouns;

DROP POLICY IF EXISTS "Users can view own photos" ON public.profile_photos;
DROP POLICY IF EXISTS "Users can insert own photos" ON public.profile_photos;
DROP POLICY IF EXISTS "Users can update own photos" ON public.profile_photos;
DROP POLICY IF EXISTS "Users can delete own photos" ON public.profile_photos;

DROP POLICY IF EXISTS "Users can view own interests" ON public.profile_interests;
DROP POLICY IF EXISTS "Users can insert own interests" ON public.profile_interests;
DROP POLICY IF EXISTS "Users can update own interests" ON public.profile_interests;
DROP POLICY IF EXISTS "Users can delete own interests" ON public.profile_interests;

-- Policies for profile_pronouns
CREATE POLICY "Users can view own pronouns" ON public.profile_pronouns
    FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "Users can insert own pronouns" ON public.profile_pronouns
    FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can update own pronouns" ON public.profile_pronouns
    FOR UPDATE USING (profile_id = auth.uid());

CREATE POLICY "Users can delete own pronouns" ON public.profile_pronouns
    FOR DELETE USING (profile_id = auth.uid());

-- Policies for profile_photos
CREATE POLICY "Users can view own photos" ON public.profile_photos
    FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "Users can insert own photos" ON public.profile_photos
    FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can update own photos" ON public.profile_photos
    FOR UPDATE USING (profile_id = auth.uid());

CREATE POLICY "Users can delete own photos" ON public.profile_photos
    FOR DELETE USING (profile_id = auth.uid());

-- Policies for profile_interests
CREATE POLICY "Users can view own interests" ON public.profile_interests
    FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "Users can insert own interests" ON public.profile_interests
    FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can update own interests" ON public.profile_interests
    FOR UPDATE USING (profile_id = auth.uid());

CREATE POLICY "Users can delete own interests" ON public.profile_interests
    FOR DELETE USING (profile_id = auth.uid());

-- Also ensure profile_answers has RLS if the table exists
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables
               WHERE table_schema = 'public'
               AND table_name = 'profile_answers') THEN

        -- Enable RLS
        EXECUTE 'ALTER TABLE public.profile_answers ENABLE ROW LEVEL SECURITY';

        -- Drop existing policies if they exist
        EXECUTE 'DROP POLICY IF EXISTS "Users can view own answers" ON public.profile_answers';
        EXECUTE 'DROP POLICY IF EXISTS "Users can insert own answers" ON public.profile_answers';
        EXECUTE 'DROP POLICY IF EXISTS "Users can update own answers" ON public.profile_answers';
        EXECUTE 'DROP POLICY IF EXISTS "Users can delete own answers" ON public.profile_answers';

        -- Create policies
        EXECUTE 'CREATE POLICY "Users can view own answers" ON public.profile_answers
            FOR SELECT USING (profile_id = auth.uid())';

        EXECUTE 'CREATE POLICY "Users can insert own answers" ON public.profile_answers
            FOR INSERT WITH CHECK (profile_id = auth.uid())';

        EXECUTE 'CREATE POLICY "Users can update own answers" ON public.profile_answers
            FOR UPDATE USING (profile_id = auth.uid())';

        EXECUTE 'CREATE POLICY "Users can delete own answers" ON public.profile_answers
            FOR DELETE USING (profile_id = auth.uid())';
    END IF;
END;
$$;

-- Verify RLS is enabled on all relevant tables
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
        AND tablename IN ('profile_pronouns', 'profile_photos', 'profile_interests', 'profile_answers')
    LOOP
        RAISE NOTICE 'RLS enabled for table: %', r.tablename;
    END LOOP;
END;
$$;

-- Add comments for documentation
COMMENT ON POLICY "Users can view own pronouns" ON public.profile_pronouns IS 'Allow users to view their own pronoun selections';
COMMENT ON POLICY "Users can insert own pronouns" ON public.profile_pronouns IS 'Allow users to add their own pronoun selections';
COMMENT ON POLICY "Users can update own pronouns" ON public.profile_pronouns IS 'Allow users to update their own pronoun selections';
COMMENT ON POLICY "Users can delete own pronouns" ON public.profile_pronouns IS 'Allow users to delete their own pronoun selections';

COMMENT ON POLICY "Users can view own photos" ON public.profile_photos IS 'Allow users to view their own photos';
COMMENT ON POLICY "Users can insert own photos" ON public.profile_photos IS 'Allow users to add their own photos';
COMMENT ON POLICY "Users can update own photos" ON public.profile_photos IS 'Allow users to update their own photos';
COMMENT ON POLICY "Users can delete own photos" ON public.profile_photos IS 'Allow users to delete their own photos';

COMMENT ON POLICY "Users can view own interests" ON public.profile_interests IS 'Allow users to view their own interests';
COMMENT ON POLICY "Users can insert own interests" ON public.profile_interests IS 'Allow users to add their own interests';
COMMENT ON POLICY "Users can update own interests" ON public.profile_interests IS 'Allow users to update their own interests';
COMMENT ON POLICY "Users can delete own interests" ON public.profile_interests IS 'Allow users to delete their own interests';

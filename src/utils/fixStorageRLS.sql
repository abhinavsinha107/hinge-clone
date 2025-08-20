-- Fix Storage RLS for LoverSpot (Newer Supabase Version)
-- This file contains SQL queries to fix storage upload issues

-- ============================================
-- 1. CHECK CURRENT STATUS
-- ============================================

-- Check if RLS is enabled on storage.objects
SELECT
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'storage' AND tablename = 'objects';

-- Check existing RLS policies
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
WHERE schemaname = 'storage' AND tablename = 'objects';

-- Check if bucket exists
SELECT
    id,
    name,
    public,
    created_at,
    updated_at
FROM storage.buckets
WHERE name = 'profiles';

-- ============================================
-- 2. ENABLE RLS (if not already enabled)
-- ============================================

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 3. DROP ALL EXISTING POLICIES (Clean Slate)
-- ============================================

-- Drop all existing policies on storage.objects for the profiles bucket
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'storage'
        AND tablename = 'objects'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
    END LOOP;
END $$;

-- ============================================
-- 4. CREATE SIMPLE WORKING POLICIES
-- ============================================

-- Policy 1: Allow authenticated users to upload/insert files
CREATE POLICY "Authenticated users can upload files" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'profiles'
);

-- Policy 2: Allow authenticated users to update their own files
CREATE POLICY "Users can update own files" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'profiles' AND
    auth.uid() = owner
)
WITH CHECK (
    bucket_id = 'profiles' AND
    auth.uid() = owner
);

-- Policy 3: Allow authenticated users to delete their own files
CREATE POLICY "Users can delete own files" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'profiles' AND
    auth.uid() = owner
);

-- Policy 4: Allow everyone to view files (public bucket)
CREATE POLICY "Anyone can view profiles" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profiles');

-- ============================================
-- 5. VERIFY THE POLICIES WERE CREATED
-- ============================================

-- List all policies on storage.objects
SELECT
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects'
ORDER BY policyname;

-- ============================================
-- 6. ALTERNATIVE: SUPER PERMISSIVE POLICIES
-- ============================================

-- If the above doesn't work, try these more permissive policies
-- WARNING: Only use for testing/development

/*
-- Drop existing policies first
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view profiles" ON storage.objects;

-- Super permissive upload policy
CREATE POLICY "Allow all authenticated uploads" ON storage.objects
FOR ALL TO authenticated
USING (bucket_id = 'profiles')
WITH CHECK (bucket_id = 'profiles');

-- Public read
CREATE POLICY "Allow public reads" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profiles');
*/

-- ============================================
-- 7. TEST QUERIES
-- ============================================

-- Test function to check if a specific user can upload
CREATE OR REPLACE FUNCTION test_user_can_upload(user_id UUID)
RETURNS TABLE(
    test TEXT,
    result BOOLEAN,
    details TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        'User exists in auth.users'::TEXT,
        EXISTS(SELECT 1 FROM auth.users WHERE id = user_id),
        CASE
            WHEN EXISTS(SELECT 1 FROM auth.users WHERE id = user_id)
            THEN 'User found'
            ELSE 'User not found - check auth'
        END;

    RETURN QUERY
    SELECT
        'Profiles bucket exists'::TEXT,
        EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'profiles'),
        CASE
            WHEN EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'profiles')
            THEN 'Bucket exists'
            ELSE 'Bucket missing - create it first'
        END;

    RETURN QUERY
    SELECT
        'RLS is enabled'::TEXT,
        (SELECT rowsecurity FROM pg_tables WHERE schemaname = 'storage' AND tablename = 'objects'),
        CASE
            WHEN (SELECT rowsecurity FROM pg_tables WHERE schemaname = 'storage' AND tablename = 'objects')
            THEN 'RLS enabled'
            ELSE 'RLS disabled - enable it'
        END;

    RETURN QUERY
    SELECT
        'Insert policy exists'::TEXT,
        EXISTS(SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND cmd = 'INSERT'),
        CASE
            WHEN EXISTS(SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND cmd = 'INSERT')
            THEN 'Insert policy found'
            ELSE 'No insert policy - create one'
        END;
END;
$$ LANGUAGE plpgsql;

-- Usage: SELECT * FROM test_user_can_upload('your-user-id-here'::UUID);

-- ============================================
-- 8. TROUBLESHOOTING STEPS
-- ============================================

/*
If uploads still fail after running these queries:

1. Check the bucket configuration in Supabase Dashboard:
   - Go to Storage > Buckets
   - Ensure "profiles" bucket exists
   - Ensure it's set to "Public" if you want public access

2. Check authentication:
   - Ensure the user is properly authenticated
   - Check that auth.uid() returns the expected user ID

3. Try the super permissive policies (section 6)

4. Check the exact error message:
   - Look for "row-level security policy" errors
   - Check if it mentions specific policy names

5. Test with Supabase Storage API directly:
   - Use the Supabase dashboard to manually upload
   - Check if it works there

6. If all else fails, temporarily disable RLS:
   ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
   (Remember to re-enable it after fixing!)
*/

-- ============================================
-- 9. RESET EVERYTHING (Nuclear Option)
-- ============================================

/*
-- Only use if you want to completely reset storage RLS

-- Disable RLS
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;

-- Drop all policies
DO $$
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN
        SELECT policyname
        FROM pg_policies
        WHERE schemaname = 'storage'
        AND tablename = 'objects'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
    END LOOP;
END $$;

-- Re-enable RLS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Then run section 4 to create new policies
*/

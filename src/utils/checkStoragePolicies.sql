-- Check Storage Policies for LoverSpot
-- This file contains SQL queries to diagnose and fix storage bucket permissions

-- ============================================
-- 1. CHECK EXISTING STORAGE POLICIES
-- ============================================

-- List all storage policies
SELECT
    id,
    name,
    bucket_id,
    definition,
    created_at
FROM storage.policies
WHERE bucket_id = 'profiles';

-- Check if bucket exists and its configuration
SELECT
    id,
    name,
    public,
    created_at,
    updated_at,
    allowed_mime_types,
    file_size_limit
FROM storage.buckets
WHERE name = 'profiles';

-- ============================================
-- 2. DROP EXISTING POLICIES (if needed)
-- ============================================

-- Remove all existing policies for profiles bucket
-- CAUTION: Only run this if you want to reset policies
/*
DELETE FROM storage.policies
WHERE bucket_id = 'profiles';
*/

-- ============================================
-- 3. CREATE NEW STORAGE POLICIES
-- ============================================

-- Policy 1: Allow authenticated users to upload to their own folder
INSERT INTO storage.policies (bucket_id, name, definition, action)
VALUES (
    'profiles',
    'Users can upload to own folder',
    jsonb_build_object(
        'effect', 'allow',
        'subject', '{{ auth.uid }}',
        'action', 'create',
        'resource', 'profiles/profile-photos/{{ auth.uid }}/*'
    ),
    'create'
)
ON CONFLICT (bucket_id, name) DO UPDATE
SET definition = EXCLUDED.definition;

-- Policy 2: Allow authenticated users to update their own files
INSERT INTO storage.policies (bucket_id, name, definition, action)
VALUES (
    'profiles',
    'Users can update own files',
    jsonb_build_object(
        'effect', 'allow',
        'subject', '{{ auth.uid }}',
        'action', 'update',
        'resource', 'profiles/profile-photos/{{ auth.uid }}/*'
    ),
    'update'
)
ON CONFLICT (bucket_id, name) DO UPDATE
SET definition = EXCLUDED.definition;

-- Policy 3: Allow authenticated users to delete their own files
INSERT INTO storage.policies (bucket_id, name, definition, action)
VALUES (
    'profiles',
    'Users can delete own files',
    jsonb_build_object(
        'effect', 'allow',
        'subject', '{{ auth.uid }}',
        'action', 'delete',
        'resource', 'profiles/profile-photos/{{ auth.uid }}/*'
    ),
    'delete'
)
ON CONFLICT (bucket_id, name) DO UPDATE
SET definition = EXCLUDED.definition;

-- Policy 4: Allow all users to read files (since bucket is public)
INSERT INTO storage.policies (bucket_id, name, definition, action)
VALUES (
    'profiles',
    'Public read access',
    jsonb_build_object(
        'effect', 'allow',
        'subject', '*',
        'action', 'read',
        'resource', 'profiles/*'
    ),
    'read'
)
ON CONFLICT (bucket_id, name) DO UPDATE
SET definition = EXCLUDED.definition;

-- ============================================
-- 4. ALTERNATIVE: RLS POLICIES (Newer Supabase)
-- ============================================

-- If using RLS-based policies (newer Supabase versions)
-- Enable RLS on storage.objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing RLS policies if any
DROP POLICY IF EXISTS "Users can upload their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Public users can view profile photos" ON storage.objects;

-- Create RLS policies for the profiles bucket
-- Policy: Users can INSERT their own photos
CREATE POLICY "Users can upload their own profile photos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'profiles' AND
    (auth.uid())::text = (storage.foldername(name))[2]
);

-- Policy: Users can UPDATE their own photos
CREATE POLICY "Users can update their own profile photos" ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'profiles' AND
    (auth.uid())::text = (storage.foldername(name))[2]
)
WITH CHECK (
    bucket_id = 'profiles' AND
    (auth.uid())::text = (storage.foldername(name))[2]
);

-- Policy: Users can DELETE their own photos
CREATE POLICY "Users can delete their own profile photos" ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'profiles' AND
    (auth.uid())::text = (storage.foldername(name))[2]
);

-- Policy: Anyone can VIEW photos (public bucket)
CREATE POLICY "Public users can view profile photos" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profiles');

-- ============================================
-- 5. SIMPLER RLS POLICIES (if above doesn't work)
-- ============================================

-- Alternative simpler policies that might work better
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public downloads" ON storage.objects;

-- Simple upload policy for authenticated users
CREATE POLICY "Allow authenticated uploads" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'profiles' AND
    auth.uid() IS NOT NULL
);

-- Simple public read policy
CREATE POLICY "Allow public downloads" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'profiles');

-- ============================================
-- 6. VERIFY POLICIES
-- ============================================

-- Check RLS policies on storage.objects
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

-- Test if RLS is enabled
SELECT
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'storage' AND tablename = 'objects';

-- ============================================
-- 7. DEBUG HELPER
-- ============================================

-- Function to test storage access for a specific user
CREATE OR REPLACE FUNCTION test_storage_access(user_id UUID)
RETURNS TABLE(
    test_name TEXT,
    result BOOLEAN,
    details TEXT
) AS $$
BEGIN
    -- Test 1: Check if user exists
    RETURN QUERY
    SELECT
        'User exists'::TEXT,
        EXISTS(SELECT 1 FROM auth.users WHERE id = user_id),
        CASE
            WHEN EXISTS(SELECT 1 FROM auth.users WHERE id = user_id)
            THEN 'User found in auth.users'
            ELSE 'User not found in auth.users'
        END;

    -- Test 2: Check bucket exists
    RETURN QUERY
    SELECT
        'Profiles bucket exists'::TEXT,
        EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'profiles'),
        CASE
            WHEN EXISTS(SELECT 1 FROM storage.buckets WHERE name = 'profiles')
            THEN 'Profiles bucket found'
            ELSE 'Profiles bucket not found'
        END;

    -- Test 3: Check if bucket is public
    RETURN QUERY
    SELECT
        'Profiles bucket is public'::TEXT,
        (SELECT public FROM storage.buckets WHERE name = 'profiles' LIMIT 1),
        CASE
            WHEN (SELECT public FROM storage.buckets WHERE name = 'profiles' LIMIT 1)
            THEN 'Bucket is public'
            ELSE 'Bucket is private'
        END;
END;
$$ LANGUAGE plpgsql;

-- Usage: SELECT * FROM test_storage_access('your-user-id-here'::UUID);

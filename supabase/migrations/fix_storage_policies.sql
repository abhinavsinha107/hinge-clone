-- Fix Storage Bucket RLS Policies for Profile Photos
-- This script creates the necessary policies to allow authenticated users to manage their profile photos

-- 1. First, check if the 'profiles' bucket exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM storage.buckets WHERE id = 'profiles'
    ) THEN
        -- Create the bucket if it doesn't exist
        INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
        VALUES (
            'profiles',
            'profiles',
            true, -- Make bucket public for reading
            false,
            5242880, -- 5MB limit
            ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg']
        );
    END IF;
END $$;

-- 2. Enable RLS on storage.objects if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can upload their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Public users can view profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload profile photos" ON storage.objects;

-- 4. Create policy for authenticated users to upload photos
-- This policy allows users to upload to their own folder: profile-photos/{user_id}/*
CREATE POLICY "Authenticated users can upload profile photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = 'profile-photos' AND
    (storage.foldername(name))[2] = auth.uid()::text
);

-- 5. Create policy for authenticated users to update their own photos
CREATE POLICY "Users can update their own profile photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = 'profile-photos' AND
    (storage.foldername(name))[2] = auth.uid()::text
)
WITH CHECK (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = 'profile-photos' AND
    (storage.foldername(name))[2] = auth.uid()::text
);

-- 6. Create policy for authenticated users to delete their own photos
CREATE POLICY "Users can delete their own profile photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = 'profile-photos' AND
    (storage.foldername(name))[2] = auth.uid()::text
);

-- 7. Create policy for public viewing of profile photos
-- This allows anyone to view profile photos (needed for the app to display photos)
CREATE POLICY "Public users can view profile photos"
ON storage.objects
FOR SELECT
TO public
USING (
    bucket_id = 'profiles' AND
    (storage.foldername(name))[1] = 'profile-photos'
);

-- 8. Alternative: If you want to restrict viewing to authenticated users only
-- Uncomment this and comment out the public policy above
-- CREATE POLICY "Authenticated users can view all profile photos"
-- ON storage.objects
-- FOR SELECT
-- TO authenticated
-- USING (
--     bucket_id = 'profiles' AND
--     (storage.foldername(name))[1] = 'profile-photos'
-- );

-- 9. Grant necessary permissions
GRANT ALL ON storage.buckets TO authenticated;
GRANT ALL ON storage.objects TO authenticated;

-- 10. Verify the policies were created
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
WHERE schemaname = 'storage'
AND tablename = 'objects'
ORDER BY policyname;

-- 11. Test function to check if current user can upload
CREATE OR REPLACE FUNCTION test_storage_upload_permission()
RETURNS TABLE (
    can_upload BOOLEAN,
    current_user_id UUID,
    test_path TEXT,
    bucket_exists BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id UUID;
    v_test_path TEXT;
    v_bucket_exists BOOLEAN;
BEGIN
    -- Get current user ID
    v_user_id := auth.uid();

    -- Build test path
    v_test_path := 'profile-photos/' || COALESCE(v_user_id::text, 'unknown') || '/test.jpg';

    -- Check if bucket exists
    SELECT EXISTS(SELECT 1 FROM storage.buckets WHERE id = 'profiles') INTO v_bucket_exists;

    RETURN QUERY
    SELECT
        v_user_id IS NOT NULL AS can_upload,
        v_user_id AS current_user_id,
        v_test_path AS test_path,
        v_bucket_exists AS bucket_exists;
END;
$$;

-- Run the test
SELECT * FROM test_storage_upload_permission();

-- Clean up test function
DROP FUNCTION IF EXISTS test_storage_upload_permission();

-- Additional debugging: Check current bucket settings
SELECT
    id,
    name,
    public,
    avif_autodetection,
    file_size_limit,
    allowed_mime_types
FROM storage.buckets
WHERE id = 'profiles';

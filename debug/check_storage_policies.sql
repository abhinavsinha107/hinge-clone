-- Debug Storage Policies and RLS Issues
-- Run this script to check why photo uploads are still being blocked

-- 1. Check if the profiles bucket exists and its configuration
SELECT
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types,
    created_at
FROM storage.buckets
WHERE id = 'profiles';

-- 2. Check all storage policies on the objects table
SELECT
    policyname,
    tablename,
    cmd,
    permissive,
    roles,
    qual AS using_expression,
    with_check AS check_expression
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects'
ORDER BY policyname;

-- 3. Check if RLS is enabled on storage.objects
SELECT
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'storage'
AND tablename = 'objects';

-- 4. Test the path parsing that policies use
-- This shows what storage.foldername() returns for a typical path
SELECT
    'profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/test.jpg' as full_path,
    storage.foldername('profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/test.jpg') as folder_array,
    (storage.foldername('profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/test.jpg'))[1] as first_folder,
    (storage.foldername('profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/test.jpg'))[2] as second_folder;

-- 5. Check if the auth.uid() function works correctly
SELECT auth.uid() as current_user_id;

-- 6. Simulate what the policy check would look like
-- Replace the UUID with your actual user ID
WITH test_values AS (
    SELECT
        'profiles' as test_bucket,
        'profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/test.jpg' as test_path,
        'cc780494-00b4-477b-92e2-519108ec51fa'::uuid as test_user_id
)
SELECT
    test_bucket,
    test_path,
    test_user_id,
    (storage.foldername(test_path))[1] = 'profile-photos' as first_folder_matches,
    (storage.foldername(test_path))[2] = test_user_id::text as second_folder_matches,
    test_bucket = 'profiles' as bucket_matches,
    -- This simulates the full policy check
    (
        test_bucket = 'profiles' AND
        (storage.foldername(test_path))[1] = 'profile-photos' AND
        (storage.foldername(test_path))[2] = test_user_id::text
    ) as would_pass_policy
FROM test_values;

-- 7. Check for any existing objects in the bucket to see the pattern
SELECT
    name,
    bucket_id,
    owner,
    created_at,
    storage.foldername(name) as folder_parts
FROM storage.objects
WHERE bucket_id = 'profiles'
LIMIT 10;

-- 8. Try to identify the exact policy that should allow the upload
SELECT
    policyname,
    cmd,
    roles,
    with_check
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects'
AND cmd = 'INSERT'
AND 'authenticated' = ANY(roles);

-- 9. Check if there are any conflicting DENY policies
SELECT
    policyname,
    cmd,
    permissive,
    roles,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'storage'
AND tablename = 'objects'
AND permissive = 'RESTRICTIVE';

-- 10. Alternative test: Create a simple test function
CREATE OR REPLACE FUNCTION test_storage_policy(
    p_user_id uuid,
    p_file_path text
)
RETURNS TABLE (
    policy_check_result boolean,
    bucket_check boolean,
    first_folder_check boolean,
    second_folder_check boolean,
    full_path text,
    folder_array text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        ('profiles' = 'profiles' AND
         (storage.foldername(p_file_path))[1] = 'profile-photos' AND
         (storage.foldername(p_file_path))[2] = p_user_id::text) as policy_check_result,
        'profiles' = 'profiles' as bucket_check,
        (storage.foldername(p_file_path))[1] = 'profile-photos' as first_folder_check,
        (storage.foldername(p_file_path))[2] = p_user_id::text as second_folder_check,
        p_file_path as full_path,
        storage.foldername(p_file_path) as folder_array;
END;
$$;

-- Test with the actual path from the error
SELECT * FROM test_storage_policy(
    'cc780494-00b4-477b-92e2-519108ec51fa'::uuid,
    'profile-photos/cc780494-00b4-477b-92e2-519108ec51fa/cc780494-00b4-477b-92e2-519108ec51fa_1755629953444_0.jpg'
);

-- Clean up
DROP FUNCTION IF EXISTS test_storage_policy(uuid, text);

-- 11. Check for any custom RLS configurations
SELECT
    c.relname,
    c.relrowsecurity,
    c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'storage'
AND c.relname = 'objects';

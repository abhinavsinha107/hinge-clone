-- Drop existing RLS (to recreate with policies)
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Policy: Users can insert their own profile
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Policy: Users can delete their own profile
CREATE POLICY "Users can delete own profile"
ON profiles FOR DELETE
TO authenticated
USING (auth.uid() = id);

-- Policy: Users can view other profiles (for browsing/dating)
CREATE POLICY "Users can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

-- Policy: Service role can do anything (for admin/system operations)
CREATE POLICY "Service role has full access"
ON profiles FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Add similar policies for related tables if they have RLS enabled
-- Check if these tables have RLS and add policies if needed

-- profile_photos
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_tables
        WHERE tablename = 'profile_photos'
        AND schemaname = 'public'
    ) THEN
        ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can manage own photos"
        ON profile_photos FOR ALL
        TO authenticated
        USING (profile_id = auth.uid())
        WITH CHECK (profile_id = auth.uid());

        CREATE POLICY "Users can view all photos"
        ON profile_photos FOR SELECT
        TO authenticated
        USING (true);
    END IF;
END $$;

-- profile_answers
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_tables
        WHERE tablename = 'profile_answers'
        AND schemaname = 'public'
    ) THEN
        ALTER TABLE profile_answers ENABLE ROW LEVEL SECURITY;

        CREATE POLICY "Users can manage own answers"
        ON profile_answers FOR ALL
        TO authenticated
        USING (profile_id = auth.uid())
        WITH CHECK (profile_id = auth.uid());

        CREATE POLICY "Users can view all answers"
        ON profile_answers FOR SELECT
        TO authenticated
        USING (true);
    END IF;
END $$;

-- Add comment for clarity
COMMENT ON POLICY "Users can view all profiles" ON profiles IS 'Allows users to browse other profiles for dating purposes';

-- Force create profile function (bypasses RLS)
CREATE OR REPLACE FUNCTION force_create_profile(p_user_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_result JSON;
BEGIN
    -- Check if profile already exists
    IF EXISTS (SELECT 1 FROM profiles WHERE id = p_user_id) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Profile already exists',
            'user_id', p_user_id
        );
    END IF;

    -- Force insert profile (SECURITY DEFINER bypasses RLS)
    INSERT INTO profiles (id, created_at, updated_at)
    VALUES (p_user_id, NOW(), NOW())
    ON CONFLICT (id) DO UPDATE
    SET updated_at = NOW();

    -- Verify the insert
    IF EXISTS (SELECT 1 FROM profiles WHERE id = p_user_id) THEN
        RETURN json_build_object(
            'success', true,
            'message', 'Profile created successfully',
            'user_id', p_user_id
        );
    ELSE
        RETURN json_build_object(
            'success', false,
            'error', 'Failed to create profile',
            'user_id', p_user_id
        );
    END IF;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION force_create_profile TO authenticated;

-- Also create a function to check profile without RLS
CREATE OR REPLACE FUNCTION check_profile_exists(p_user_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_exists BOOLEAN;
    v_profile_data JSON;
BEGIN
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = p_user_id) INTO v_exists;

    IF v_exists THEN
        SELECT row_to_json(p) INTO v_profile_data
        FROM (
            SELECT id, created_at, updated_at, first_name, last_name
            FROM profiles
            WHERE id = p_user_id
        ) p;
    END IF;

    RETURN json_build_object(
        'exists', v_exists,
        'user_id', p_user_id,
        'profile_data', v_profile_data
    );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION check_profile_exists TO authenticated;

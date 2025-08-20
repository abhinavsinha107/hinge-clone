-- Function to get current auth user ID for debugging
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN auth.uid()::TEXT;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_current_user_id TO authenticated;

-- Function to debug profile existence
CREATE OR REPLACE FUNCTION debug_profile_check()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_auth_id UUID;
    v_profile_exists BOOLEAN;
    v_profile_data JSON;
BEGIN
    v_auth_id := auth.uid();

    -- Check if profile exists
    SELECT EXISTS(
        SELECT 1 FROM profiles WHERE id = v_auth_id
    ) INTO v_profile_exists;

    -- Get profile data if exists
    IF v_profile_exists THEN
        SELECT row_to_json(p) INTO v_profile_data
        FROM (
            SELECT id, created_at, updated_at, first_name
            FROM profiles
            WHERE id = v_auth_id
        ) p;
    END IF;

    RETURN json_build_object(
        'auth_uid', v_auth_id,
        'profile_exists', v_profile_exists,
        'profile_data', v_profile_data
    );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION debug_profile_check TO authenticated;

-- Also create a function to manually create profile if needed
CREATE OR REPLACE FUNCTION create_profile_for_current_user()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_auth_id UUID;
    v_profile_exists BOOLEAN;
    v_result JSON;
BEGIN
    v_auth_id := auth.uid();

    IF v_auth_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'No authenticated user'
        );
    END IF;

    -- Check if profile already exists
    SELECT EXISTS(
        SELECT 1 FROM profiles WHERE id = v_auth_id
    ) INTO v_profile_exists;

    IF v_profile_exists THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Profile already exists',
            'user_id', v_auth_id
        );
    END IF;

    -- Create profile
    INSERT INTO profiles (id, created_at, updated_at)
    VALUES (v_auth_id, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    RETURN json_build_object(
        'success', true,
        'message', 'Profile created successfully',
        'user_id', v_auth_id
    );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION create_profile_for_current_user TO authenticated;

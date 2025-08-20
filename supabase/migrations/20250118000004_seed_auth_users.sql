-- Migration to handle seed profiles and auth users relationship
--
-- Issue: Seed profiles exist in the profiles table but don't have corresponding auth.users entries
-- This causes foreign key constraint violations when trying to interact with seed profiles

-- Option 1: Create a helper function to identify seed profiles without auth users
CREATE OR REPLACE FUNCTION get_profiles_without_auth_users()
RETURNS TABLE (
    profile_id UUID,
    first_name TEXT,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        p.id,
        p.first_name,
        p.created_at
    FROM profiles p
    LEFT JOIN auth.users u ON p.id = u.id
    WHERE u.id IS NULL
    ORDER BY p.created_at;
END;
$$;

-- Option 2: Create a function to check if both users exist before operations
CREATE OR REPLACE FUNCTION verify_users_exist(p_user1_id UUID, p_user2_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user1_exists BOOLEAN;
    v_user2_exists BOOLEAN;
    v_user1_profile BOOLEAN;
    v_user2_profile BOOLEAN;
BEGIN
    -- Check auth.users
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE id = p_user1_id) INTO v_user1_exists;
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE id = p_user2_id) INTO v_user2_exists;

    -- Check profiles
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = p_user1_id) INTO v_user1_profile;
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = p_user2_id) INTO v_user2_profile;

    RETURN json_build_object(
        'user1_auth_exists', v_user1_exists,
        'user1_profile_exists', v_user1_profile,
        'user2_auth_exists', v_user2_exists,
        'user2_profile_exists', v_user2_profile,
        'both_valid', v_user1_exists AND v_user1_profile AND v_user2_exists AND v_user2_profile
    );
END;
$$;

-- Option 3: For development/testing only - Create a modified send_direct_date_request function
-- that bypasses auth user checks for seed data
CREATE OR REPLACE FUNCTION send_direct_date_request_dev(
    p_recipient_id UUID,
    p_date_type_id INTEGER DEFAULT NULL,
    p_venue_type_id INTEGER DEFAULT NULL,
    p_proposed_date TIMESTAMP DEFAULT NULL,
    p_proposed_time_flexibility TEXT DEFAULT 'flexible',
    p_message TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_requester_id UUID;
    v_can_send BOOLEAN;
    v_request_id UUID;
    v_recipient_name TEXT;
    v_requester_name TEXT;
    v_is_seed_recipient BOOLEAN;
BEGIN
    -- Get current user
    v_requester_id := auth.uid();

    IF v_requester_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User not authenticated'
        );
    END IF;

    -- Check if recipient is a seed profile (starts with zeros)
    v_is_seed_recipient := p_recipient_id::TEXT LIKE '00000000-%';

    -- For seed profiles, skip auth.users check
    IF v_is_seed_recipient THEN
        -- Just check if profile exists
        IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_recipient_id) THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Recipient profile not found'
            );
        END IF;
    ELSE
        -- For real users, check both auth and profile
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_recipient_id) THEN
            RETURN json_build_object(
                'success', false,
                'error', 'Recipient user not found'
            );
        END IF;
    END IF;

    -- Check if user can send request
    v_can_send := can_send_direct_date_request(v_requester_id);

    IF NOT v_can_send THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Daily direct date request limit reached or feature not available in your plan'
        );
    END IF;

    -- Get recipient name
    SELECT first_name INTO v_recipient_name
    FROM profiles
    WHERE id = p_recipient_id;

    -- Get requester name
    SELECT first_name INTO v_requester_name
    FROM profiles
    WHERE id = v_requester_id;

    -- Check for existing pending request
    IF EXISTS (
        SELECT 1 FROM direct_date_requests
        WHERE requester_id = v_requester_id
        AND recipient_id = p_recipient_id
        AND status = 'pending'
    ) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'You already have a pending request with this person'
        );
    END IF;

    -- Insert the request
    INSERT INTO direct_date_requests (
        requester_id,
        recipient_id,
        date_type_id,
        venue_type_id,
        proposed_date,
        proposed_time_flexibility,
        message
    ) VALUES (
        v_requester_id,
        p_recipient_id,
        p_date_type_id,
        p_venue_type_id,
        p_proposed_date,
        p_proposed_time_flexibility,
        p_message
    ) RETURNING id INTO v_request_id;

    -- Update usage tracking
    UPDATE usage_tracking
    SET
        daily_direct_date_requests = daily_direct_date_requests + 1,
        updated_at = NOW()
    WHERE user_id = v_requester_id;

    -- Insert notification for recipient (only for non-seed profiles)
    IF NOT v_is_seed_recipient THEN
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            data,
            created_at
        ) VALUES (
            p_recipient_id,
            'direct_date_request',
            'New Date Request!',
            v_requester_name || ' wants to go on a date with you',
            json_build_object(
                'request_id', v_request_id,
                'requester_id', v_requester_id,
                'requester_name', v_requester_name
            ),
            NOW()
        );
    END IF;

    RETURN json_build_object(
        'success', true,
        'request_id', v_request_id,
        'message', 'Date request sent successfully'
    );
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_profiles_without_auth_users TO authenticated;
GRANT EXECUTE ON FUNCTION verify_users_exist TO authenticated;
GRANT EXECUTE ON FUNCTION send_direct_date_request_dev TO authenticated;

-- Add helpful comments
COMMENT ON FUNCTION get_profiles_without_auth_users IS 'Returns all profiles that don''t have corresponding auth.users entries';
COMMENT ON FUNCTION verify_users_exist IS 'Checks if two users exist in both auth.users and profiles tables';
COMMENT ON FUNCTION send_direct_date_request_dev IS 'Development version that allows sending requests to seed profiles without auth users';

-- Instructions for creating auth users for seed profiles:
--
-- You cannot directly insert into auth.users via SQL. Instead:
-- 1. Use Supabase Dashboard > Authentication > Users > Add User
-- 2. Or use the Supabase Admin API to create users programmatically
-- 3. Or use this function to identify which profiles need auth users:
--    SELECT * FROM get_profiles_without_auth_users();
--
-- For testing purposes, you can use send_direct_date_request_dev() instead
-- of send_direct_date_request() to bypass auth checks for seed profiles.

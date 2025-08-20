-- Clean up all existing versions of send_direct_date_request functions
-- Drop all overloaded versions of the function

DROP FUNCTION IF EXISTS send_direct_date_request(UUID, INTEGER, INTEGER, TIMESTAMP, TEXT, TEXT);
DROP FUNCTION IF EXISTS send_direct_date_request_dev(UUID, INTEGER, INTEGER, TIMESTAMP, TEXT, TEXT);
DROP FUNCTION IF EXISTS send_direct_date_request_fixed(UUID, INTEGER, INTEGER, TIMESTAMP, TEXT, TEXT);

-- Also drop any other variants that might exist
DO $$
DECLARE
    func_record RECORD;
BEGIN
    FOR func_record IN
        SELECT proname, oidvectortypes(proargtypes) as args
        FROM pg_proc
        WHERE proname IN ('send_direct_date_request', 'send_direct_date_request_dev', 'send_direct_date_request_fixed')
    LOOP
        EXECUTE format('DROP FUNCTION IF EXISTS %s(%s)', func_record.proname, func_record.args);
    END LOOP;
END $$;

-- Create a single, clean version of the function
CREATE OR REPLACE FUNCTION send_direct_date_request(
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
    v_auth_user_id UUID;
    v_requester_profile_id UUID;
    v_request_id UUID;
    v_recipient_name TEXT;
    v_requester_name TEXT;
    v_subscription_tier TEXT;
    v_daily_limit INTEGER;
    v_daily_used INTEGER;
BEGIN
    -- Get current authenticated user ID
    v_auth_user_id := auth.uid();

    IF v_auth_user_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User not authenticated'
        );
    END IF;

    -- IMPORTANT: Look up the profile ID from the user_id
    -- This is the key fix - we need the profile.id, not the auth user id
    SELECT id INTO v_requester_profile_id
    FROM profiles
    WHERE user_id = v_auth_user_id;

    IF v_requester_profile_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User profile not found for authenticated user',
            'debug_info', json_build_object(
                'auth_user_id', v_auth_user_id,
                'profile_found', false
            )
        );
    END IF;

    -- Check if recipient profile exists
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_recipient_id) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Recipient profile not found'
        );
    END IF;

    -- Check subscription tier and limits
    SELECT s.tier INTO v_subscription_tier
    FROM subscriptions s
    WHERE s.user_id = v_auth_user_id
    AND s.is_active = true;

    -- Set default tier if no subscription found
    v_subscription_tier := COALESCE(v_subscription_tier, 'free');

    -- Get daily limit based on tier
    v_daily_limit := CASE v_subscription_tier
        WHEN 'free' THEN 0
        WHEN 'plus' THEN 2
        WHEN 'gold' THEN 6
        WHEN 'premium' THEN 10
        ELSE 0
    END;

    -- Check if free tier (no direct date requests allowed)
    IF v_daily_limit = 0 THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Direct date requests are not available in the free tier. Please upgrade your subscription.'
        );
    END IF;

    -- Get daily usage count
    SELECT COALESCE(daily_direct_date_requests, 0) INTO v_daily_used
    FROM usage_tracking
    WHERE user_id = v_auth_user_id
    AND last_reset_daily = CURRENT_DATE;

    -- If no usage tracking record exists, create one
    IF v_daily_used IS NULL THEN
        INSERT INTO usage_tracking (user_id, daily_direct_date_requests, last_reset_daily)
        VALUES (v_auth_user_id, 0, CURRENT_DATE)
        ON CONFLICT (user_id) DO UPDATE
        SET last_reset_daily = CURRENT_DATE,
            daily_direct_date_requests = 0;

        v_daily_used := 0;
    END IF;

    -- Check daily limit
    IF v_daily_used >= v_daily_limit THEN
        RETURN json_build_object(
            'success', false,
            'error', format('You have reached your daily limit of %s direct date requests. Upgrade your plan for more requests.', v_daily_limit)
        );
    END IF;

    -- Get names for notification
    SELECT first_name INTO v_recipient_name FROM profiles WHERE id = p_recipient_id;
    SELECT first_name INTO v_requester_name FROM profiles WHERE id = v_requester_profile_id;

    -- Check for existing pending request
    IF EXISTS (
        SELECT 1 FROM direct_date_requests
        WHERE requester_id = v_requester_profile_id
        AND recipient_id = p_recipient_id
        AND status = 'pending'
    ) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'You already have a pending request with this person'
        );
    END IF;

    -- Insert the request using the profile IDs
    INSERT INTO direct_date_requests (
        requester_id,
        recipient_id,
        date_type_id,
        venue_type_id,
        proposed_date,
        proposed_time_flexibility,
        message
    ) VALUES (
        v_requester_profile_id,  -- Use the profile ID, not auth user ID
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
    WHERE user_id = v_auth_user_id;

    -- Insert notification for recipient (if they have a user_id)
    IF EXISTS (SELECT 1 FROM profiles WHERE id = p_recipient_id AND user_id IS NOT NULL) THEN
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            data,
            created_at
        ) VALUES (
            p_recipient_id,  -- Notifications use profile ID
            'direct_date_request',
            'New Date Request!',
            COALESCE(v_requester_name, 'Someone') || ' wants to go on a date with you',
            json_build_object(
                'request_id', v_request_id,
                'requester_id', v_requester_profile_id,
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

EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'success', false,
            'error', 'An error occurred: ' || SQLERRM,
            'debug_info', json_build_object(
                'auth_user_id', v_auth_user_id,
                'requester_profile_id', v_requester_profile_id,
                'recipient_id', p_recipient_id
            )
        );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION send_direct_date_request TO authenticated;

-- Add helpful comment
COMMENT ON FUNCTION send_direct_date_request IS 'Sends a direct date request. Properly handles the distinction between auth user IDs and profile IDs.';

-- Also update the can_send_direct_date_request function to use profile IDs correctly
DROP FUNCTION IF EXISTS can_send_direct_date_request(UUID);

CREATE OR REPLACE FUNCTION can_send_direct_date_request(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id UUID;
    v_subscription_tier TEXT;
    v_daily_limit INTEGER;
    v_daily_used INTEGER;
BEGIN
    -- Get the user_id from the profile_id
    SELECT user_id INTO v_user_id
    FROM profiles
    WHERE id = p_profile_id;

    IF v_user_id IS NULL THEN
        RETURN FALSE;
    END IF;

    -- Check subscription tier
    SELECT s.tier INTO v_subscription_tier
    FROM subscriptions s
    WHERE s.user_id = v_user_id
    AND s.is_active = true;

    v_subscription_tier := COALESCE(v_subscription_tier, 'free');

    -- Get daily limit based on tier
    v_daily_limit := CASE v_subscription_tier
        WHEN 'free' THEN 0
        WHEN 'plus' THEN 2
        WHEN 'gold' THEN 6
        WHEN 'premium' THEN 10
        ELSE 0
    END;

    IF v_daily_limit = 0 THEN
        RETURN FALSE;
    END IF;

    -- Check daily usage
    SELECT COALESCE(daily_direct_date_requests, 0) INTO v_daily_used
    FROM usage_tracking
    WHERE user_id = v_user_id
    AND last_reset_daily = CURRENT_DATE;

    RETURN COALESCE(v_daily_used, 0) < v_daily_limit;
END;
$$;

GRANT EXECUTE ON FUNCTION can_send_direct_date_request TO authenticated;

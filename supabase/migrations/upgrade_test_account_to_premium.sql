-- Upgrade specific test account to Premium tier for testing
-- This migration upgrades the account with the specified phone number to Premium

DO $$
DECLARE
    v_user_id UUID;
    v_profile_id UUID;
    v_phone_number TEXT := '+1234567890'; -- Replace with the actual phone number
BEGIN
    -- Get the user_id from auth.users based on phone number
    SELECT id INTO v_user_id
    FROM auth.users
    WHERE phone = v_phone_number
    LIMIT 1;

    -- Get the profile_id from profiles
    SELECT id INTO v_profile_id
    FROM profiles
    WHERE phone = v_phone_number
    LIMIT 1;

    IF v_user_id IS NOT NULL THEN
        -- Update or insert subscription record
        INSERT INTO subscriptions (
            user_id,
            tier,
            is_active,
            expires_at,
            platform,
            created_at,
            updated_at
        ) VALUES (
            v_user_id,
            'premium',
            true,
            NOW() + INTERVAL '1 year', -- Give 1 year of premium for testing
            'web',
            NOW(),
            NOW()
        )
        ON CONFLICT (user_id)
        DO UPDATE SET
            tier = 'premium',
            is_active = true,
            expires_at = NOW() + INTERVAL '1 year',
            updated_at = NOW();

        -- Reset usage tracking for the user
        INSERT INTO usage_tracking (
            user_id,
            daily_swipes,
            daily_date_publish,
            daily_date_join,
            daily_direct_date_requests,
            last_reset_daily,
            created_at,
            updated_at
        ) VALUES (
            v_user_id,
            0,
            0,
            0,
            0,
            CURRENT_DATE,
            NOW(),
            NOW()
        )
        ON CONFLICT (user_id)
        DO UPDATE SET
            daily_swipes = 0,
            daily_date_publish = 0,
            daily_date_join = 0,
            daily_direct_date_requests = 0,
            last_reset_daily = CURRENT_DATE,
            updated_at = NOW();

        RAISE NOTICE 'Successfully upgraded user % to Premium tier', v_phone_number;
        RAISE NOTICE 'User ID: %', v_user_id;
        RAISE NOTICE 'Premium expires at: %', NOW() + INTERVAL '1 year';
    ELSE
        RAISE NOTICE 'User with phone number % not found', v_phone_number;
    END IF;
END $$;

-- Verify the upgrade
SELECT
    u.phone,
    s.tier,
    s.is_active,
    s.expires_at,
    ut.daily_direct_date_requests,
    ut.last_reset_daily
FROM auth.users u
LEFT JOIN subscriptions s ON u.id = s.user_id
LEFT JOIN usage_tracking ut ON u.id = ut.user_id
WHERE u.phone = '+1234567890'; -- Replace with the actual phone number

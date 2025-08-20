-- Upgrade specific user to Premium tier
-- User ID: 7d3324ab-8752-4ae7-8a60-a7614583fd6f

-- Step 1: Update or create subscription record for the specific user
INSERT INTO subscriptions (
    user_id,
    tier,
    is_active,
    expires_at,
    platform,
    created_at,
    updated_at
) VALUES (
    '7d3324ab-8752-4ae7-8a60-a7614583fd6f',
    'premium',
    true,
    NOW() + INTERVAL '1 year',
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

-- Step 2: Initialize or reset usage tracking for Premium features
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
    '7d3324ab-8752-4ae7-8a60-a7614583fd6f',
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

-- Step 3: Also ensure the profile exists (in case it doesn't)
INSERT INTO profiles (
    id,
    user_id,
    phone,
    created_at,
    updated_at
)
SELECT
    gen_random_uuid(),
    '7d3324ab-8752-4ae7-8a60-a7614583fd6f',
    phone,
    NOW(),
    NOW()
FROM auth.users
WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
ON CONFLICT (user_id) DO NOTHING;

-- Step 4: Verify the upgrade was successful
SELECT
    u.id as user_id,
    u.phone,
    u.email,
    p.first_name,
    s.tier as subscription_tier,
    s.is_active as subscription_active,
    s.expires_at as premium_expires,
    ut.daily_direct_date_requests as direct_requests_used_today,
    10 - COALESCE(ut.daily_direct_date_requests, 0) as direct_requests_remaining,
    ut.daily_date_publish as dates_published_today,
    10 - COALESCE(ut.daily_date_publish, 0) as dates_publish_remaining,
    ut.daily_date_join as dates_joined_today,
    50 - COALESCE(ut.daily_date_join, 0) as dates_join_remaining,
    ut.last_reset_daily as usage_last_reset
FROM auth.users u
LEFT JOIN profiles p ON p.user_id = u.id
LEFT JOIN subscriptions s ON s.user_id = u.id
LEFT JOIN usage_tracking ut ON ut.user_id = u.id
WHERE u.id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f';

-- Additional check: Show all test accounts and their subscription status
SELECT
    u.phone,
    u.id as user_id,
    p.first_name,
    s.tier as subscription_tier,
    s.is_active,
    CASE
        WHEN s.tier = 'premium' THEN '✅ Premium - 10 direct date requests/day'
        WHEN s.tier = 'gold' THEN '🥇 Gold - 6 direct date requests/day'
        WHEN s.tier = 'plus' THEN '➕ Plus - 2 direct date requests/day'
        ELSE '🆓 Free - No direct date requests'
    END as features
FROM auth.users u
LEFT JOIN profiles p ON p.user_id = u.id
LEFT JOIN subscriptions s ON s.user_id = u.id
WHERE u.phone IN (
    '+18761234567',
    '+10000000000',
    '+10000000001',
    '+10000000002'
)
OR u.id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
ORDER BY u.phone;

-- Success message
SELECT
    '✅ User 7d3324ab-8752-4ae7-8a60-a7614583fd6f has been upgraded to PREMIUM tier!' as message,
    'Valid until: ' || (NOW() + INTERVAL '1 year')::date as expires,
    '10 direct date requests per day' as feature1,
    '10 date publishes per day' as feature2,
    '50 date joins per day' as feature3,
    'Unlimited swipes' as feature4,
    'All premium features unlocked' as feature5;

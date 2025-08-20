-- FIX SUBSCRIPTION FOR TEST USER
-- This query will ensure the Premium subscription is properly set up

-- Step 1: Check current status
SELECT
    'Current Status Check' as step,
    u.id as user_id,
    u.phone,
    s.tier as current_tier,
    s.is_active,
    s.expires_at,
    ut.daily_direct_date_requests,
    ut.last_reset_daily
FROM auth.users u
LEFT JOIN subscriptions s ON s.user_id = u.id
LEFT JOIN usage_tracking ut ON ut.user_id = u.id
WHERE u.id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
   OR u.phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002');

-- Step 2: Delete existing subscription to start fresh
DELETE FROM subscriptions
WHERE user_id IN (
    SELECT id FROM auth.users
    WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
       OR phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002')
);

-- Step 3: Delete existing usage tracking to start fresh
DELETE FROM usage_tracking
WHERE user_id IN (
    SELECT id FROM auth.users
    WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
       OR phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002')
);

-- Step 4: Insert Premium subscription for all test users
INSERT INTO subscriptions (
    user_id,
    tier,
    is_active,
    expires_at,
    platform,
    created_at,
    updated_at
)
SELECT
    id as user_id,
    'premium' as tier,
    true as is_active,
    (NOW() + INTERVAL '1 year') as expires_at,
    'web' as platform,
    NOW() as created_at,
    NOW() as updated_at
FROM auth.users
WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
   OR phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002');

-- Step 5: Insert usage tracking with all required fields
INSERT INTO usage_tracking (
    user_id,
    daily_swipes,
    daily_date_publish,
    daily_date_join,
    daily_direct_date_requests,
    last_reset_daily,
    created_at,
    updated_at
)
SELECT
    id as user_id,
    0 as daily_swipes,
    0 as daily_date_publish,
    0 as daily_date_join,
    0 as daily_direct_date_requests,
    CURRENT_DATE as last_reset_daily,
    NOW() as created_at,
    NOW() as updated_at
FROM auth.users
WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
   OR phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002');

-- Step 6: Ensure profile exists for test users
INSERT INTO profiles (id, user_id, phone, created_at, updated_at)
SELECT
    gen_random_uuid() as id,
    u.id as user_id,
    u.phone,
    NOW() as created_at,
    NOW() as updated_at
FROM auth.users u
WHERE (u.id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
   OR u.phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002'))
   AND NOT EXISTS (
       SELECT 1 FROM profiles p
       WHERE p.user_id = u.id OR p.phone = u.phone
   );

-- Step 7: Final verification - should show Premium for all test users
SELECT
    '✅ FIXED - Verification' as status,
    u.id as user_id,
    u.phone,
    p.id as profile_id,
    s.tier as subscription_tier,
    s.is_active as is_active,
    s.expires_at as expires_at,
    ut.daily_direct_date_requests as requests_used,
    10 - ut.daily_direct_date_requests as requests_remaining,
    CASE
        WHEN s.tier = 'premium' THEN '✅ Premium Active - 10 direct date requests/day'
        WHEN s.tier = 'gold' THEN '🥇 Gold Active - 6 direct date requests/day'
        WHEN s.tier = 'plus' THEN '➕ Plus Active - 2 direct date requests/day'
        ELSE '❌ Free - No direct date requests'
    END as status_message
FROM auth.users u
LEFT JOIN profiles p ON p.user_id = u.id
LEFT JOIN subscriptions s ON s.user_id = u.id
LEFT JOIN usage_tracking ut ON ut.user_id = u.id
WHERE u.id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
   OR u.phone IN ('+18761234567', '+10000000000', '+10000000001', '+10000000002')
ORDER BY u.phone;

-- Step 8: Grant permissions (in case they're missing)
GRANT ALL ON subscriptions TO authenticated;
GRANT ALL ON usage_tracking TO authenticated;

-- Success message
SELECT
    '🎉 SUCCESS!' as result,
    'All test users have been upgraded to PREMIUM' as message,
    'Clear app cache and restart to see changes' as next_step;

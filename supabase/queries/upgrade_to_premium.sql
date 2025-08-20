-- Simple SQL query to upgrade a specific account to Premium tier for testing
-- Replace the phone number with the actual phone number you want to upgrade

-- Step 1: Update or create subscription record for the user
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
    NOW() + INTERVAL '1 year' as expires_at,
    'web' as platform,
    NOW() as created_at,
    NOW() as updated_at
FROM auth.users
WHERE phone = '+1234567890'  -- REPLACE THIS WITH YOUR ACTUAL PHONE NUMBER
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
WHERE phone = '+1234567890'  -- REPLACE THIS WITH YOUR ACTUAL PHONE NUMBER
ON CONFLICT (user_id)
DO UPDATE SET
    daily_direct_date_requests = 0,
    last_reset_daily = CURRENT_DATE,
    updated_at = NOW();

-- Step 3: Verify the upgrade was successful
SELECT
    u.phone,
    u.id as user_id,
    p.first_name,
    s.tier as subscription_tier,
    s.is_active,
    s.expires_at,
    'Premium Features:' as features,
    '- 10 direct date requests per day' as feature1,
    '- 10 date publishes per day' as feature2,
    '- 50 date joins per day' as feature3,
    '- Unlimited swipes' as feature4,
    '- All premium features' as feature5
FROM auth.users u
LEFT JOIN profiles p ON p.user_id = u.id
LEFT JOIN subscriptions s ON s.user_id = u.id
WHERE u.phone = '+1234567890';  -- REPLACE THIS WITH YOUR ACTUAL PHONE NUMBER

-- Note: After running this query, the user will have:
-- 1. Premium tier subscription valid for 1 year
-- 2. 10 direct date requests per day
-- 3. 10 date event publishes per day
-- 4. 50 date event joins per day
-- 5. Unlimited swipes
-- 6. Access to all premium features including message before match, priority likes, etc.

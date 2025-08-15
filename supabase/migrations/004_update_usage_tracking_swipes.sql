-- Migration to update usage tracking for combined swipes and daily date limits

-- Add new daily_swipes column
ALTER TABLE usage_tracking
ADD COLUMN IF NOT EXISTS daily_swipes INTEGER DEFAULT 0;

-- Migrate existing data: combine likes and dislikes into swipes
UPDATE usage_tracking
SET daily_swipes = COALESCE(daily_likes, 0) + COALESCE(daily_dislikes, 0);

-- Drop the now-unused columns
ALTER TABLE usage_tracking
DROP COLUMN IF EXISTS daily_likes,
DROP COLUMN IF EXISTS daily_dislikes,
DROP COLUMN IF EXISTS monthly_date_publish,
DROP COLUMN IF EXISTS monthly_date_join,
DROP COLUMN IF EXISTS last_reset_monthly;

-- Update the reset_daily_usage function
CREATE OR REPLACE FUNCTION reset_daily_usage()
RETURNS void AS $$
BEGIN
  UPDATE usage_tracking
  SET
    daily_swipes = 0,
    daily_date_publish = 0,
    daily_date_join = 0,
    last_reset_daily = CURRENT_DATE
  WHERE last_reset_daily < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- Drop the monthly reset function as it's no longer needed
DROP FUNCTION IF EXISTS reset_monthly_usage();

-- Create a scheduled job to reset daily limits (if using pg_cron extension)
-- This is optional and depends on your setup
-- SELECT cron.schedule('reset-daily-usage', '0 0 * * *', 'SELECT reset_daily_usage();');

-- Update any existing stored procedures or functions that reference the old columns
-- This ensures backward compatibility

-- Add comment to document the change
COMMENT ON COLUMN usage_tracking.daily_swipes IS 'Combined daily swipes limit (likes + dislikes)';
COMMENT ON COLUMN usage_tracking.daily_date_publish IS 'Daily limit for creating date events';
COMMENT ON COLUMN usage_tracking.daily_date_join IS 'Daily limit for joining date events';

-- Create an index on the new column for better performance
CREATE INDEX IF NOT EXISTS idx_usage_tracking_daily_swipes ON usage_tracking(daily_swipes);

-- Ensure all existing users have usage tracking records
INSERT INTO usage_tracking (user_id, daily_swipes, daily_date_publish, daily_date_join)
SELECT
  u.id,
  0,
  0,
  0
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM usage_tracking ut WHERE ut.user_id = u.id
)
ON CONFLICT (user_id) DO NOTHING;

-- Update the check_subscription_expiration function to ensure proper tier management
CREATE OR REPLACE FUNCTION check_subscription_expiration()
RETURNS void AS $$
BEGIN
  -- Expire subscriptions that have passed their expiration date
  UPDATE subscriptions
  SET
    is_active = false,
    tier = 'free'
  WHERE expires_at < NOW() AND is_active = true;

  -- Reset usage for users who have been downgraded
  UPDATE usage_tracking ut
  SET
    daily_swipes = 0,
    daily_date_publish = 0,
    daily_date_join = 0
  FROM subscriptions s
  WHERE ut.user_id = s.user_id
    AND s.tier = 'free'
    AND s.updated_at >= NOW() - INTERVAL '1 minute';
END;
$$ LANGUAGE plpgsql;

-- Add a helper function to get user's current usage and limits
CREATE OR REPLACE FUNCTION get_user_usage_info(p_user_id UUID)
RETURNS TABLE (
  daily_swipes_used INTEGER,
  daily_date_publish_used INTEGER,
  daily_date_join_used INTEGER,
  subscription_tier VARCHAR(20),
  swipes_limit INTEGER,
  date_publish_limit INTEGER,
  date_join_limit INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(ut.daily_swipes, 0) as daily_swipes_used,
    COALESCE(ut.daily_date_publish, 0) as daily_date_publish_used,
    COALESCE(ut.daily_date_join, 0) as daily_date_join_used,
    COALESCE(s.tier, 'free') as subscription_tier,
    CASE
      WHEN COALESCE(s.tier, 'free') = 'free' THEN 60
      ELSE NULL -- NULL represents unlimited
    END as swipes_limit,
    CASE COALESCE(s.tier, 'free')
      WHEN 'free' THEN 2
      WHEN 'plus' THEN 3
      WHEN 'gold' THEN 5
      WHEN 'premium' THEN 10
      ELSE 2
    END as date_publish_limit,
    CASE COALESCE(s.tier, 'free')
      WHEN 'free' THEN 3
      WHEN 'plus' THEN 10
      WHEN 'gold' THEN 20
      WHEN 'premium' THEN 50
      ELSE 3
    END as date_join_limit
  FROM usage_tracking ut
  LEFT JOIN subscriptions s ON ut.user_id = s.user_id
  WHERE ut.user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission on the new function
GRANT EXECUTE ON FUNCTION get_user_usage_info(UUID) TO authenticated;

-- Add direct date request functionality for one-on-one dates from Discover page

-- Create direct_date_requests table
CREATE TABLE IF NOT EXISTS direct_date_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    date_type_id INTEGER REFERENCES date_types(id),
    venue_type_id INTEGER REFERENCES venue_types(id),
    proposed_date TIMESTAMPTZ,
    proposed_time_flexibility TEXT CHECK (proposed_time_flexibility IN ('exact', 'morning', 'afternoon', 'evening', 'flexible')),
    message TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'expired', 'cancelled')),
    rejection_reason TEXT,
    date_id UUID REFERENCES dates(id), -- Will be populated when accepted and date is created
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '48 hours'),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Prevent self-requests
    CONSTRAINT no_self_requests CHECK (requester_id != recipient_id)
);

-- Create partial unique index to prevent duplicate pending requests
CREATE UNIQUE INDEX idx_unique_pending_requests
ON direct_date_requests(requester_id, recipient_id)
WHERE status = 'pending';

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_direct_date_requests_requester ON direct_date_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_direct_date_requests_recipient ON direct_date_requests(recipient_id);
CREATE INDEX IF NOT EXISTS idx_direct_date_requests_status ON direct_date_requests(status);
CREATE INDEX IF NOT EXISTS idx_direct_date_requests_expires ON direct_date_requests(expires_at);
CREATE INDEX IF NOT EXISTS idx_direct_date_requests_created ON direct_date_requests(created_at DESC);

-- Enable RLS
ALTER TABLE direct_date_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users can view their own direct date requests" ON direct_date_requests;
DROP POLICY IF EXISTS "Users can create direct date requests" ON direct_date_requests;
DROP POLICY IF EXISTS "Users can update their received requests" ON direct_date_requests;

-- Users can view requests they sent or received
CREATE POLICY "Users can view their own direct date requests"
ON direct_date_requests FOR SELECT
USING (
    requester_id = auth.uid() OR
    recipient_id = auth.uid()
);

-- Users can create requests (with limits checked in function)
CREATE POLICY "Users can create direct date requests"
ON direct_date_requests FOR INSERT
WITH CHECK (requester_id = auth.uid());

-- Recipients can update requests sent to them
CREATE POLICY "Users can update their received requests"
ON direct_date_requests FOR UPDATE
USING (recipient_id = auth.uid())
WITH CHECK (recipient_id = auth.uid());

-- Add tracking column to usage_tracking table
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'usage_tracking'
        AND column_name = 'daily_direct_date_requests'
    ) THEN
        ALTER TABLE usage_tracking
        ADD COLUMN daily_direct_date_requests INTEGER DEFAULT 0;
    END IF;
END $$;

-- Function to check if user can send direct date request
CREATE OR REPLACE FUNCTION can_send_direct_date_request(p_requester_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_subscription_tier TEXT;
    v_daily_limit INTEGER;
    v_used_today INTEGER;
BEGIN
    -- Get user's subscription tier
    SELECT tier INTO v_subscription_tier
    FROM subscriptions
    WHERE user_id = p_requester_id
    AND is_active = true;

    -- Default to free if no subscription
    v_subscription_tier := COALESCE(v_subscription_tier, 'free');

    -- Set daily limit based on tier
    CASE v_subscription_tier
        WHEN 'free' THEN v_daily_limit := 0;
        WHEN 'plus' THEN v_daily_limit := 2;
        WHEN 'gold' THEN v_daily_limit := 6;
        WHEN 'premium' THEN v_daily_limit := 10;
        ELSE v_daily_limit := 0;
    END CASE;

    -- Free users cannot send direct date requests
    IF v_daily_limit = 0 THEN
        RETURN FALSE;
    END IF;

    -- Get count of requests sent today
    SELECT daily_direct_date_requests INTO v_used_today
    FROM usage_tracking
    WHERE user_id = p_requester_id;

    -- Check if under limit
    RETURN COALESCE(v_used_today, 0) < v_daily_limit;
END;
$$;

-- Function to send direct date request
CREATE OR REPLACE FUNCTION send_direct_date_request(
    p_recipient_id UUID,
    p_date_type_id INTEGER DEFAULT NULL,
    p_venue_type_id INTEGER DEFAULT NULL,
    p_proposed_date TIMESTAMPTZ DEFAULT NULL,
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
BEGIN
    -- Get current user
    v_requester_id := auth.uid();

    IF v_requester_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User not authenticated'
        );
    END IF;

    -- Check if user can send request
    v_can_send := can_send_direct_date_request(v_requester_id);

    IF NOT v_can_send THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Daily direct date request limit reached or feature not available in your plan'
        );
    END IF;

    -- Check if recipient exists
    SELECT first_name INTO v_recipient_name
    FROM profiles
    WHERE id = p_recipient_id;

    IF v_recipient_name IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Recipient not found'
        );
    END IF;

    -- Get requester name for notification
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

    -- Create the request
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
    )
    RETURNING id INTO v_request_id;

    -- Update usage tracking
    UPDATE usage_tracking
    SET daily_direct_date_requests = COALESCE(daily_direct_date_requests, 0) + 1
    WHERE user_id = v_requester_id;

    -- Insert if not exists
    INSERT INTO usage_tracking (user_id, daily_direct_date_requests)
    SELECT v_requester_id, 1
    WHERE NOT EXISTS (
        SELECT 1 FROM usage_tracking WHERE user_id = v_requester_id
    );

    -- Create notification for recipient
    INSERT INTO notifications (
        user_id,
        type,
        title,
        body,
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

    RETURN json_build_object(
        'success', true,
        'request_id', v_request_id,
        'message', 'Date request sent successfully'
    );
END;
$$;

-- Function to respond to direct date request
CREATE OR REPLACE FUNCTION respond_to_direct_date_request(
    p_request_id UUID,
    p_accept BOOLEAN,
    p_rejection_reason TEXT DEFAULT NULL,
    p_venue_id INTEGER DEFAULT NULL,
    p_final_date_time TIMESTAMPTZ DEFAULT NULL,
    p_date_description TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_recipient_id UUID;
    v_request RECORD;
    v_date_id UUID;
    v_requester_name TEXT;
    v_recipient_name TEXT;
BEGIN
    -- Get current user
    v_recipient_id := auth.uid();

    IF v_recipient_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User not authenticated'
        );
    END IF;

    -- Get request details
    SELECT * INTO v_request
    FROM direct_date_requests
    WHERE id = p_request_id
    AND recipient_id = v_recipient_id
    AND status = 'pending';

    IF v_request IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Request not found or already processed'
        );
    END IF;

    -- Get names for notifications
    SELECT first_name INTO v_requester_name
    FROM profiles WHERE id = v_request.requester_id;

    SELECT first_name INTO v_recipient_name
    FROM profiles WHERE id = v_recipient_id;

    IF p_accept THEN
        -- Create a private date event (max_participants = 2)
        IF p_venue_id IS NOT NULL AND p_final_date_time IS NOT NULL THEN
            INSERT INTO dates (
                creator_id,
                date_type_id,
                venue_id,
                date_time,
                max_participants,
                description,
                is_private,
                created_at
            ) VALUES (
                v_recipient_id,
                v_request.date_type_id,
                p_venue_id,
                p_final_date_time,
                2, -- One-on-one date
                COALESCE(p_date_description, 'Direct date from ' || v_requester_name),
                true,
                NOW()
            )
            RETURNING id INTO v_date_id;

            -- Auto-accept the requester to the date
            INSERT INTO date_requests (
                date_id,
                profile_id,
                status,
                created_at
            ) VALUES (
                v_date_id,
                v_request.requester_id,
                'accepted',
                NOW()
            );
        END IF;

        -- Update request status
        UPDATE direct_date_requests
        SET
            status = 'accepted',
            date_id = v_date_id,
            updated_at = NOW()
        WHERE id = p_request_id;

        -- Notify requester of acceptance
        INSERT INTO notifications (
            user_id,
            type,
            title,
            body,
            data
        ) VALUES (
            v_request.requester_id,
            'direct_date_accepted',
            'Date Request Accepted!',
            v_recipient_name || ' accepted your date request',
            json_build_object(
                'request_id', p_request_id,
                'date_id', v_date_id,
                'recipient_name', v_recipient_name
            )
        );

        RETURN json_build_object(
            'success', true,
            'date_id', v_date_id,
            'message', 'Date request accepted'
        );
    ELSE
        -- Reject the request
        UPDATE direct_date_requests
        SET
            status = 'rejected',
            rejection_reason = p_rejection_reason,
            updated_at = NOW()
        WHERE id = p_request_id;

        -- Notify requester of rejection
        INSERT INTO notifications (
            user_id,
            type,
            title,
            body,
            data
        ) VALUES (
            v_request.requester_id,
            'direct_date_rejected',
            'Date Request Update',
            v_recipient_name || ' is not available for this date',
            json_build_object(
                'request_id', p_request_id,
                'recipient_name', v_recipient_name
            )
        );

        RETURN json_build_object(
            'success', true,
            'message', 'Date request declined'
        );
    END IF;
END;
$$;

-- Function to get pending direct date requests for a user
CREATE OR REPLACE FUNCTION get_pending_direct_date_requests()
RETURNS TABLE (
    id UUID,
    requester_id UUID,
    requester_name TEXT,
    requester_photos JSONB,
    recipient_id UUID,
    recipient_name TEXT,
    recipient_photos JSONB,
    date_type_name TEXT,
    date_type_emoji TEXT,
    venue_type_name TEXT,
    proposed_date TIMESTAMPTZ,
    proposed_time_flexibility TEXT,
    message TEXT,
    created_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    direction TEXT -- 'sent' or 'received'
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        ddr.id,
        ddr.requester_id,
        rq.first_name as requester_name,
        rq.photos as requester_photos,
        ddr.recipient_id,
        rc.first_name as recipient_name,
        rc.photos as recipient_photos,
        dt.name as date_type_name,
        dt.emoji as date_type_emoji,
        vt.name as venue_type_name,
        ddr.proposed_date,
        ddr.proposed_time_flexibility,
        ddr.message,
        ddr.created_at,
        ddr.expires_at,
        CASE
            WHEN ddr.requester_id = auth.uid() THEN 'sent'
            ELSE 'received'
        END as direction
    FROM direct_date_requests ddr
    LEFT JOIN profiles rq ON ddr.requester_id = rq.id
    LEFT JOIN profiles rc ON ddr.recipient_id = rc.id
    LEFT JOIN date_types dt ON ddr.date_type_id = dt.id
    LEFT JOIN venue_types vt ON ddr.venue_type_id = vt.id
    WHERE (ddr.requester_id = auth.uid() OR ddr.recipient_id = auth.uid())
    AND ddr.status = 'pending'
    AND ddr.expires_at > NOW()
    ORDER BY ddr.created_at DESC;
END;
$$;

-- Function to expire old requests
CREATE OR REPLACE FUNCTION expire_old_direct_date_requests()
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE direct_date_requests
    SET status = 'expired', updated_at = NOW()
    WHERE status = 'pending'
    AND expires_at < NOW();
END;
$$;

-- Create a scheduled job to expire old requests (requires pg_cron extension)
-- This should be run daily
-- SELECT cron.schedule('expire-direct-date-requests', '0 0 * * *', 'SELECT expire_old_direct_date_requests();');

-- Grant permissions
GRANT ALL ON direct_date_requests TO authenticated;
GRANT EXECUTE ON FUNCTION can_send_direct_date_request TO authenticated;
GRANT EXECUTE ON FUNCTION send_direct_date_request TO authenticated;
GRANT EXECUTE ON FUNCTION respond_to_direct_date_request TO authenticated;
GRANT EXECUTE ON FUNCTION get_pending_direct_date_requests TO authenticated;

-- Add column to dates table for private dates
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'dates'
        AND column_name = 'is_private'
    ) THEN
        ALTER TABLE dates
        ADD COLUMN is_private BOOLEAN DEFAULT false;
    END IF;
END $$;

-- Update get_available_dates function to exclude private dates
-- Drop existing function first to avoid return type conflict
DROP FUNCTION IF EXISTS get_available_dates();

CREATE OR REPLACE FUNCTION get_available_dates()
RETURNS TABLE (
  id uuid,
  creator_id uuid,
  date_type_id integer,
  venue_type_id integer,
  venue_id integer,
  description text,
  date_time timestamptz,
  max_participants integer,
  current_participants integer,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  request_status text,
  date_type_name text,
  date_type_emoji text,
  venue_type_name text,
  venue_type_emoji text,
  venue_name text,
  city_name text,
  creator_first_name text
)
language plpgsql
security definer
as $$
begin
  return query
  select
    d.id,
    d.creator_id,
    d.date_type_id,
    vt.id as venue_type_id,
    d.venue_id,
    d.description,
    d.date_time,
    d.max_participants,
    coalesce(
      (select count(*)::integer
       from date_requests dr
       where dr.date_id = d.id
       and dr.status = 'accepted'),
      0
    ) as current_participants,
    d.status,
    d.created_at,
    d.updated_at,
    coalesce(
      (select dr.status
       from date_requests dr
       where dr.date_id = d.id
       and dr.profile_id = auth.uid()
       limit 1),
      'none'
    ) as request_status,
    dt.name as date_type_name,
    dt.emoji as date_type_emoji,
    vt.name as venue_type_name,
    vt.emoji as venue_type_emoji,
    v.name as venue_name,
    c.name as city_name,
    p.first_name as creator_first_name
  from dates d
  join date_types dt on d.date_type_id = dt.id
  join venues v on d.venue_id = v.id
  join venue_types vt on v.venue_type_id = vt.id
  join cities c on v.city_id = c.id
  join profiles p on d.creator_id = p.id
  where d.creator_id != auth.uid()
    and d.date_time > now()
    and d.status = 'active'
    and d.is_private = false  -- Exclude private dates
    and coalesce(
      (select count(*)::integer
       from date_requests dr
       where dr.date_id = d.id
       and dr.status = 'accepted'),
      0
    ) < d.max_participants
  order by d.date_time asc;
end;
$$;

-- Comments
COMMENT ON TABLE direct_date_requests IS 'Stores one-on-one date requests sent directly from user profiles';
COMMENT ON FUNCTION send_direct_date_request IS 'Sends a direct date request to another user with subscription tier limits';
COMMENT ON FUNCTION respond_to_direct_date_request IS 'Accept or reject a direct date request and optionally create a date event';
COMMENT ON FUNCTION get_pending_direct_date_requests IS 'Returns all pending direct date requests for the current user';

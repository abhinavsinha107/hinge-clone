-- Add date cancellation functionality

-- Add status column to dates table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'dates'
        AND column_name = 'status'
    ) THEN
        ALTER TABLE dates
        ADD COLUMN status text DEFAULT 'active'
        CHECK (status IN ('active', 'cancelled', 'completed'));
    END IF;
END $$;

-- Add cancelled_at timestamp
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'dates'
        AND column_name = 'cancelled_at'
    ) THEN
        ALTER TABLE dates
        ADD COLUMN cancelled_at timestamptz;
    END IF;
END $$;

-- Add cancellation_reason column
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
        AND table_name = 'dates'
        AND column_name = 'cancellation_reason'
    ) THEN
        ALTER TABLE dates
        ADD COLUMN cancellation_reason text;
    END IF;
END $$;

-- Create function to cancel a date
CREATE OR REPLACE FUNCTION cancel_date(
    p_date_id uuid,
    p_reason text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id uuid;
    v_creator_id uuid;
    v_date_time timestamptz;
    v_current_status text;
    v_participant_ids uuid[];
    v_result json;
BEGIN
    -- Get the current user
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User not authenticated';
    END IF;

    -- Get date details
    SELECT creator_id, date_time, status
    INTO v_creator_id, v_date_time, v_current_status
    FROM dates
    WHERE id = p_date_id;

    -- Check if date exists
    IF v_creator_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Date not found'
        );
    END IF;

    -- Check if user is the creator
    IF v_creator_id != v_user_id THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Only the date creator can cancel the date'
        );
    END IF;

    -- Check if date is already cancelled
    IF v_current_status = 'cancelled' THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Date is already cancelled'
        );
    END IF;

    -- Check if date has already passed
    IF v_date_time < NOW() THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Cannot cancel a date that has already passed'
        );
    END IF;

    -- Get all participants who have accepted requests (using profile_id instead of requester_id)
    SELECT array_agg(profile_id)
    INTO v_participant_ids
    FROM date_requests
    WHERE date_id = p_date_id
    AND status = 'accepted';

    -- Start transaction
    BEGIN
        -- Update the date status
        UPDATE dates
        SET
            status = 'cancelled',
            cancelled_at = NOW(),
            cancellation_reason = p_reason,
            updated_at = NOW()
        WHERE id = p_date_id;

        -- Update all pending/accepted requests to cancelled
        UPDATE date_requests
        SET
            status = 'cancelled',
            updated_at = NOW()
        WHERE date_id = p_date_id
        AND status IN ('pending', 'accepted');

        -- Create notifications for all accepted participants
        IF v_participant_ids IS NOT NULL THEN
            INSERT INTO notifications (
                user_id,
                type,
                title,
                body,
                data,
                created_at
            )
            SELECT
                unnest(v_participant_ids),
                'date_cancelled',
                'Date Cancelled',
                'A date you were planning to attend has been cancelled',
                json_build_object(
                    'date_id', p_date_id,
                    'reason', p_reason
                ),
                NOW();
        END IF;

        -- Return success
        v_result := json_build_object(
            'success', true,
            'date_id', p_date_id,
            'cancelled_at', NOW(),
            'participants_notified', COALESCE(array_length(v_participant_ids, 1), 0)
        );

        RETURN v_result;

    EXCEPTION
        WHEN OTHERS THEN
            -- Rollback will happen automatically
            RAISE;
    END;
END;
$$;

-- Create function to get cancellable dates for a user
CREATE OR REPLACE FUNCTION get_cancellable_dates()
RETURNS TABLE (
    id uuid,
    date_time timestamptz,
    venue_name text,
    city_name text,
    date_type_name text,
    date_type_emoji text,
    participants_count integer,
    max_participants integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        d.id,
        d.date_time,
        v.name as venue_name,
        c.name as city_name,
        dt.name as date_type_name,
        dt.emoji as date_type_emoji,
        COALESCE(
            (SELECT COUNT(*)::integer
             FROM date_requests dr
             WHERE dr.date_id = d.id
             AND dr.status = 'accepted'),
            0
        ) as participants_count,
        d.max_participants
    FROM dates d
    JOIN venues v ON d.venue_id = v.id
    JOIN cities c ON v.city_id = c.id
    JOIN date_types dt ON d.date_type_id = dt.id
    WHERE d.creator_id = auth.uid()
    AND d.status = 'active'
    AND d.date_time > NOW()
    ORDER BY d.date_time ASC;
END;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION cancel_date TO authenticated;
GRANT EXECUTE ON FUNCTION get_cancellable_dates TO authenticated;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_dates_status ON dates(status);
CREATE INDEX IF NOT EXISTS idx_dates_cancelled_at ON dates(cancelled_at);
CREATE INDEX IF NOT EXISTS idx_date_requests_status ON date_requests(status);

-- Add comment
COMMENT ON FUNCTION cancel_date IS 'Cancels a date event and notifies all accepted participants';
COMMENT ON FUNCTION get_cancellable_dates IS 'Returns all active future dates created by the current user that can be cancelled';

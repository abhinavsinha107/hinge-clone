-- Add date messaging functionality

-- Create date_messages table if it doesn't exist
CREATE TABLE IF NOT EXISTS date_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date_id UUID NOT NULL REFERENCES dates(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
    is_edited BOOLEAN DEFAULT false,
    edited_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_date_messages_date_id ON date_messages(date_id);
CREATE INDEX IF NOT EXISTS idx_date_messages_sender_id ON date_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_date_messages_created_at ON date_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_date_messages_date_created ON date_messages(date_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE date_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view messages for dates they participate in" ON date_messages;
DROP POLICY IF EXISTS "Users can send messages to dates they participate in" ON date_messages;
DROP POLICY IF EXISTS "Users can update their own messages" ON date_messages;
DROP POLICY IF EXISTS "Users can delete their own messages" ON date_messages;

-- Create RLS policies for date_messages

-- Policy: Users can view messages for dates they're part of
CREATE POLICY "Users can view messages for dates they participate in"
ON date_messages FOR SELECT
USING (
    EXISTS (
        -- User is the date creator
        SELECT 1 FROM dates
        WHERE dates.id = date_messages.date_id
        AND dates.creator_id = auth.uid()
    )
    OR
    EXISTS (
        -- User has an accepted request for this date
        SELECT 1 FROM date_requests
        WHERE date_requests.date_id = date_messages.date_id
        AND date_requests.requester_id = auth.uid()
        AND date_requests.status = 'accepted'
    )
);

-- Policy: Users can send messages to dates they participate in
CREATE POLICY "Users can send messages to dates they participate in"
ON date_messages FOR INSERT
WITH CHECK (
    sender_id = auth.uid()
    AND (
        EXISTS (
            -- User is the date creator
            SELECT 1 FROM dates
            WHERE dates.id = date_messages.date_id
            AND dates.creator_id = auth.uid()
            AND dates.status = 'active'
        )
        OR
        EXISTS (
            -- User has an accepted request for this date
            SELECT 1 FROM date_requests
            WHERE date_requests.date_id = date_messages.date_id
            AND date_requests.requester_id = auth.uid()
            AND date_requests.status = 'accepted'
        )
    )
);

-- Policy: Users can update their own messages
CREATE POLICY "Users can update their own messages"
ON date_messages FOR UPDATE
USING (sender_id = auth.uid())
WITH CHECK (sender_id = auth.uid());

-- Policy: Users can delete their own messages
CREATE POLICY "Users can delete their own messages"
ON date_messages FOR DELETE
USING (sender_id = auth.uid());

-- Create function to get date chat participants
CREATE OR REPLACE FUNCTION get_date_participants(p_date_id UUID)
RETURNS TABLE (
    id UUID,
    first_name TEXT,
    last_name TEXT,
    photos JSONB,
    role TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    -- Get the date creator
    SELECT
        p.id,
        p.first_name,
        p.last_name,
        p.photos,
        'creator'::TEXT as role
    FROM profiles p
    JOIN dates d ON d.creator_id = p.id
    WHERE d.id = p_date_id

    UNION

    -- Get accepted participants
    SELECT
        p.id,
        p.first_name,
        p.last_name,
        p.photos,
        'participant'::TEXT as role
    FROM profiles p
    JOIN date_requests dr ON dr.requester_id = p.id
    WHERE dr.date_id = p_date_id
    AND dr.status = 'accepted';
END;
$$;

-- Create function to get unread message count for a date
CREATE OR REPLACE FUNCTION get_date_unread_count(p_date_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_last_read_at TIMESTAMPTZ;
    v_unread_count INTEGER;
BEGIN
    -- Get the last read timestamp for this user and date
    SELECT last_read_at INTO v_last_read_at
    FROM date_message_reads
    WHERE date_id = p_date_id
    AND user_id = auth.uid();

    -- If no read record exists, count all messages
    IF v_last_read_at IS NULL THEN
        SELECT COUNT(*)::INTEGER INTO v_unread_count
        FROM date_messages
        WHERE date_id = p_date_id
        AND sender_id != auth.uid();
    ELSE
        -- Count messages after last read
        SELECT COUNT(*)::INTEGER INTO v_unread_count
        FROM date_messages
        WHERE date_id = p_date_id
        AND sender_id != auth.uid()
        AND created_at > v_last_read_at;
    END IF;

    RETURN COALESCE(v_unread_count, 0);
END;
$$;

-- Create table to track message read status
CREATE TABLE IF NOT EXISTS date_message_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date_id UUID NOT NULL REFERENCES dates(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    last_read_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(date_id, user_id)
);

-- Add indexes for message reads
CREATE INDEX IF NOT EXISTS idx_date_message_reads_date_user ON date_message_reads(date_id, user_id);

-- Enable RLS for message reads
ALTER TABLE date_message_reads ENABLE ROW LEVEL SECURITY;

-- Policies for message reads
DROP POLICY IF EXISTS "Users can view their own read status" ON date_message_reads;
DROP POLICY IF EXISTS "Users can update their own read status" ON date_message_reads;

CREATE POLICY "Users can view their own read status"
ON date_message_reads FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own read status"
ON date_message_reads FOR ALL
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION mark_date_messages_read(p_date_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO date_message_reads (date_id, user_id, last_read_at)
    VALUES (p_date_id, auth.uid(), NOW())
    ON CONFLICT (date_id, user_id)
    DO UPDATE SET
        last_read_at = NOW(),
        updated_at = NOW();
END;
$$;

-- Function to send system message when someone joins a date
CREATE OR REPLACE FUNCTION send_date_system_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_name TEXT;
BEGIN
    -- Only send message when request is accepted
    IF NEW.status = 'accepted' AND (OLD IS NULL OR OLD.status != 'accepted') THEN
        -- Get the user's name
        SELECT first_name INTO v_user_name
        FROM profiles
        WHERE id = NEW.requester_id;

        -- Insert system message
        INSERT INTO date_messages (
            date_id,
            sender_id,
            message,
            message_type
        ) VALUES (
            NEW.date_id,
            NEW.requester_id,
            v_user_name || ' has joined the date!',
            'system'
        );
    END IF;

    RETURN NEW;
END;
$$;

-- Create trigger for system messages
DROP TRIGGER IF EXISTS date_request_accepted_message ON date_requests;
CREATE TRIGGER date_request_accepted_message
    AFTER INSERT OR UPDATE ON date_requests
    FOR EACH ROW
    EXECUTE FUNCTION send_date_system_message();

-- Function to get recent messages for a date
CREATE OR REPLACE FUNCTION get_date_messages(
    p_date_id UUID,
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    date_id UUID,
    sender_id UUID,
    sender_first_name TEXT,
    sender_photos JSONB,
    message TEXT,
    message_type TEXT,
    is_edited BOOLEAN,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Check if user has access to this date
    IF NOT EXISTS (
        SELECT 1 FROM dates
        WHERE dates.id = p_date_id
        AND dates.creator_id = auth.uid()
    ) AND NOT EXISTS (
        SELECT 1 FROM date_requests
        WHERE date_requests.date_id = p_date_id
        AND date_requests.requester_id = auth.uid()
        AND date_requests.status = 'accepted'
    ) THEN
        RAISE EXCEPTION 'Access denied to this date chat';
    END IF;

    -- Mark messages as read
    PERFORM mark_date_messages_read(p_date_id);

    -- Return messages with sender info
    RETURN QUERY
    SELECT
        dm.id,
        dm.date_id,
        dm.sender_id,
        p.first_name as sender_first_name,
        p.photos as sender_photos,
        dm.message,
        dm.message_type,
        dm.is_edited,
        dm.created_at
    FROM date_messages dm
    JOIN profiles p ON p.id = dm.sender_id
    WHERE dm.date_id = p_date_id
    ORDER BY dm.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$;

-- Grant necessary permissions
GRANT ALL ON date_messages TO authenticated;
GRANT ALL ON date_message_reads TO authenticated;
GRANT EXECUTE ON FUNCTION get_date_participants TO authenticated;
GRANT EXECUTE ON FUNCTION get_date_unread_count TO authenticated;
GRANT EXECUTE ON FUNCTION mark_date_messages_read TO authenticated;
GRANT EXECUTE ON FUNCTION get_date_messages TO authenticated;

-- Add comments
COMMENT ON TABLE date_messages IS 'Stores chat messages for date events';
COMMENT ON TABLE date_message_reads IS 'Tracks when users last read messages in a date chat';
COMMENT ON FUNCTION get_date_participants IS 'Returns all participants of a date event';
COMMENT ON FUNCTION get_date_unread_count IS 'Returns count of unread messages for a user in a date chat';
COMMENT ON FUNCTION mark_date_messages_read IS 'Marks all messages in a date chat as read for the current user';
COMMENT ON FUNCTION get_date_messages IS 'Returns paginated messages for a date chat';

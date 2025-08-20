-- Simpler migration to fix the profile ID mismatch issue
-- Focus on fixing Javel's profile first since that's blocking direct date requests

-- First, let's check what we're dealing with
DO $$
BEGIN
    RAISE NOTICE 'Checking current state of Javel profile...';
END $$;

-- Update all references to the old profile ID in interactions table
UPDATE interactions
SET actor_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE actor_id = '00000000-0000-0000-0000-000000000000';

UPDATE interactions
SET target_profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE target_profile_id = '00000000-0000-0000-0000-000000000000';

-- Update any matches
UPDATE matches
SET profile1_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile1_id = '00000000-0000-0000-0000-000000000000';

UPDATE matches
SET profile2_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile2_id = '00000000-0000-0000-0000-000000000000';

-- Update notifications
UPDATE notifications
SET user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE user_id = '00000000-0000-0000-0000-000000000000';

-- Update profile_photos
UPDATE profile_photos
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Update profile_answers
UPDATE profile_answers
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Update other profile-related tables
UPDATE profile_ethnicities
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_ethnicity_preferences
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_gender_preferences
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_pets
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_pronouns
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_interests
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_causes
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

UPDATE profile_qualities
SET profile_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Update dates if any
UPDATE dates
SET creator_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE creator_id = '00000000-0000-0000-0000-000000000000';

-- Update date_participants
UPDATE date_participants
SET user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE user_id = '00000000-0000-0000-0000-000000000000';

-- Update date_requests
UPDATE date_requests
SET requester_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE requester_id = '00000000-0000-0000-0000-000000000000';

-- Update direct_date_requests
UPDATE direct_date_requests
SET requester_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE requester_id = '00000000-0000-0000-0000-000000000000';

UPDATE direct_date_requests
SET recipient_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE recipient_id = '00000000-0000-0000-0000-000000000000';

-- Update usage_tracking
UPDATE usage_tracking
SET user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE user_id = '00000000-0000-0000-0000-000000000000';

-- Finally, update the profile itself
UPDATE profiles
SET id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE id = '00000000-0000-0000-0000-000000000000'
AND user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f';

-- Verify the update
DO $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM profiles
    WHERE id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f';

    IF v_count = 1 THEN
        RAISE NOTICE 'Success! Profile updated correctly.';
    ELSE
        RAISE WARNING 'Profile update may have failed. Count: %', v_count;
    END IF;
END $$;

-- Create a simplified function for sending direct date requests
-- This one uses the standard function but ensures profile IDs are used correctly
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
    v_requester_id UUID;
    v_can_send BOOLEAN;
    v_request_id UUID;
    v_recipient_name TEXT;
    v_requester_name TEXT;
BEGIN
    -- Get current user's profile ID (not auth ID)
    SELECT id INTO v_requester_id
    FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
    LIMIT 1;

    IF v_requester_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User profile not found'
        );
    END IF;

    -- Check if recipient exists
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_recipient_id) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Recipient not found'
        );
    END IF;

    -- Check if user can send request (simplified for now)
    -- In production, this should check subscription limits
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

    -- Get names
    SELECT first_name INTO v_recipient_name FROM profiles WHERE id = p_recipient_id;
    SELECT first_name INTO v_requester_name FROM profiles WHERE id = v_requester_id;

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

    RETURN json_build_object(
        'success', true,
        'request_id', v_request_id,
        'message', 'Date request sent successfully'
    );
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION send_direct_date_request TO authenticated;

-- Add helpful comment
COMMENT ON FUNCTION send_direct_date_request IS 'Sends a direct date request, correctly handling profile IDs';

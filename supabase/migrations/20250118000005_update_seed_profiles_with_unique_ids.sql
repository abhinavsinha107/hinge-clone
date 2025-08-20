-- Migration to update seed profiles with proper unique UUIDs
-- This will fix the issue where seed profiles have predictable IDs starting with 00000000-

-- First, let's handle the special case where profile ID doesn't match user_id
-- Update Javel's profile to have ID matching the user_id
UPDATE profiles
SET id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f'
WHERE id = '00000000-0000-0000-0000-000000000000'
AND user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f';

-- Now let's update all the other seed profiles with proper UUIDs
-- We'll do this in a transaction to ensure consistency

BEGIN;

-- Temporarily disable foreign key checks for this transaction
SET CONSTRAINTS ALL DEFERRED;

-- Create a temporary table to store the ID mappings
CREATE TEMP TABLE profile_id_mappings (
    old_id UUID,
    new_id UUID
);

-- Insert mappings for all seed profiles (excluding the one we just fixed)
INSERT INTO profile_id_mappings (old_id, new_id)
SELECT
    id as old_id,
    gen_random_uuid() as new_id
FROM profiles
WHERE id::text LIKE '00000000-%'
AND id != '7d3324ab-8752-4ae7-8a60-a7614583fd6f';

-- Update profile_photos
UPDATE profile_photos pp
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pp.profile_id = pim.old_id;

-- Update profile_answers
UPDATE profile_answers pa
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pa.profile_id = pim.old_id;

-- Update profile_ethnicities
UPDATE profile_ethnicities pe
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pe.profile_id = pim.old_id;

-- Update profile_ethnicity_preferences
UPDATE profile_ethnicity_preferences pep
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pep.profile_id = pim.old_id;

-- Update profile_gender_preferences
UPDATE profile_gender_preferences pgp
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pgp.profile_id = pim.old_id;

-- Update profile_pets
UPDATE profile_pets pp
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pp.profile_id = pim.old_id;

-- Update profile_pronouns
UPDATE profile_pronouns pp
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pp.profile_id = pim.old_id;

-- Update profile_interests
UPDATE profile_interests pi
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pi.profile_id = pim.old_id;

-- Update profile_causes
UPDATE profile_causes pc
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pc.profile_id = pim.old_id;

-- Update profile_qualities
UPDATE profile_qualities pq
SET profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE pq.profile_id = pim.old_id;

-- Update any existing interactions
-- Note: interactions table uses actor_id not profile_id
UPDATE interactions i
SET actor_id = pim.new_id
FROM profile_id_mappings pim
WHERE i.actor_id = pim.old_id;

UPDATE interactions i
SET target_profile_id = pim.new_id
FROM profile_id_mappings pim
WHERE i.target_profile_id = pim.old_id;

-- Update matches
UPDATE matches m
SET profile1_id = pim.new_id
FROM profile_id_mappings pim
WHERE m.profile1_id = pim.old_id;

UPDATE matches m
SET profile2_id = pim.new_id
FROM profile_id_mappings pim
WHERE m.profile2_id = pim.old_id;

-- Update notifications
UPDATE notifications n
SET user_id = pim.new_id
FROM profile_id_mappings pim
WHERE n.user_id = pim.old_id;

-- Update direct_date_requests if any exist
UPDATE direct_date_requests ddr
SET requester_id = pim.new_id
FROM profile_id_mappings pim
WHERE ddr.requester_id = pim.old_id;

UPDATE direct_date_requests ddr
SET recipient_id = pim.new_id
FROM profile_id_mappings pim
WHERE ddr.recipient_id = pim.old_id;

-- Update dates
UPDATE dates d
SET creator_id = pim.new_id
FROM profile_id_mappings pim
WHERE d.creator_id = pim.old_id;

-- Update date_participants
UPDATE date_participants dp
SET user_id = pim.new_id
FROM profile_id_mappings pim
WHERE dp.user_id = pim.old_id;

-- Update date_requests
UPDATE date_requests dr
SET requester_id = pim.new_id
FROM profile_id_mappings pim
WHERE dr.requester_id = pim.old_id;

-- Update likes table if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'likes') THEN
        UPDATE likes l
        SET liker_id = pim.new_id
        FROM profile_id_mappings pim
        WHERE l.liker_id = pim.old_id;

        UPDATE likes l
        SET liked_id = pim.new_id
        FROM profile_id_mappings pim
        WHERE l.liked_id = pim.old_id;
    END IF;
END $$;

-- Update blocks table if it exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'blocks') THEN
        UPDATE blocks b
        SET blocker_id = pim.new_id
        FROM profile_id_mappings pim
        WHERE b.blocker_id = pim.old_id;

        UPDATE blocks b
        SET blocked_id = pim.new_id
        FROM profile_id_mappings pim
        WHERE b.blocked_id = pim.old_id;
    END IF;
END $$;

-- Finally, update the profiles table itself
-- This must be done last to avoid foreign key constraint violations
UPDATE profiles p
SET id = pim.new_id
FROM profile_id_mappings pim
WHERE p.id = pim.old_id;

-- Log the changes for reference
DO $$
DECLARE
    mapping RECORD;
BEGIN
    FOR mapping IN SELECT * FROM profile_id_mappings LOOP
        RAISE NOTICE 'Updated profile ID from % to %', mapping.old_id, mapping.new_id;
    END LOOP;
END $$;

COMMIT;

-- Verify the updates
SELECT
    'Total profiles updated: ' || COUNT(*)::text as result
FROM profiles
WHERE id::text NOT LIKE '00000000-%';

-- Create a function to get profile ID from user ID for better consistency
CREATE OR REPLACE FUNCTION get_profile_id_from_user_id(p_user_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_profile_id UUID;
BEGIN
    -- First try to find by matching id = user_id
    SELECT id INTO v_profile_id
    FROM profiles
    WHERE id = p_user_id;

    -- If not found, try to find by user_id column
    IF v_profile_id IS NULL THEN
        SELECT id INTO v_profile_id
        FROM profiles
        WHERE user_id = p_user_id;
    END IF;

    RETURN v_profile_id;
END;
$$;

GRANT EXECUTE ON FUNCTION get_profile_id_from_user_id TO authenticated;

-- Update the send_direct_date_request functions to use profile IDs correctly
CREATE OR REPLACE FUNCTION send_direct_date_request_fixed(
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
    v_requester_user_id UUID;
    v_requester_profile_id UUID;
    v_can_send BOOLEAN;
    v_request_id UUID;
    v_recipient_name TEXT;
    v_requester_name TEXT;
BEGIN
    -- Get current user
    v_requester_user_id := auth.uid();

    IF v_requester_user_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User not authenticated'
        );
    END IF;

    -- Get the profile ID for the authenticated user
    v_requester_profile_id := get_profile_id_from_user_id(v_requester_user_id);

    IF v_requester_profile_id IS NULL THEN
        RETURN json_build_object(
            'success', false,
            'error', 'User profile not found'
        );
    END IF;

    -- Check if recipient profile exists
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_recipient_id) THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Recipient profile not found'
        );
    END IF;

    -- Check if user can send request
    v_can_send := can_send_direct_date_request(v_requester_profile_id);

    IF NOT v_can_send THEN
        RETURN json_build_object(
            'success', false,
            'error', 'Daily direct date request limit reached or feature not available in your plan'
        );
    END IF;

    -- Get names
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
        v_requester_profile_id,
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
    WHERE user_id = v_requester_profile_id;

    -- Insert notification for recipient
    INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        data,
        created_at
    ) VALUES (
        p_recipient_id,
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

    RETURN json_build_object(
        'success', true,
        'request_id', v_request_id,
        'message', 'Date request sent successfully'
    );
END;
$$;

GRANT EXECUTE ON FUNCTION send_direct_date_request_fixed TO authenticated;

-- Add comment
COMMENT ON FUNCTION send_direct_date_request_fixed IS 'Fixed version that correctly handles the profile ID vs user ID distinction';

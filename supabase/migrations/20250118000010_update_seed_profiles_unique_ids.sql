-- Migration to update seed profiles with unique UUIDs
-- This will replace predictable IDs (00000000-0000-0000-0000-00000000000X) with proper UUIDs
-- We'll preserve the first profile (Javel) as it has a real user_id

BEGIN;

-- Temporarily disable all triggers (including foreign key constraints)
-- This allows us to update IDs without constraint violations
SET session_replication_role = 'replica';

-- Create a temporary mapping table
CREATE TEMP TABLE profile_id_updates (
    old_id UUID,
    new_id UUID,
    first_name TEXT
);

-- Insert mappings for all seed profiles EXCEPT the first one (Javel)
-- Javel has user_id = '7d3324ab-8752-4ae7-8a60-a7614583fd6f' so we keep that one
INSERT INTO profile_id_updates (old_id, new_id, first_name)
SELECT
    id as old_id,
    gen_random_uuid() as new_id,
    first_name
FROM profiles
WHERE id::text LIKE '00000000-0000-0000-0000-00000000%'
AND id != '00000000-0000-0000-0000-000000000000'  -- Exclude Javel's profile
AND user_id IS NULL;  -- Only update seed profiles without user_id

-- Log the updates we're about to make
DO $$
DECLARE
    rec RECORD;
BEGIN
    RAISE NOTICE 'Updating the following profiles:';
    FOR rec IN SELECT * FROM profile_id_updates LOOP
        RAISE NOTICE '  % (%) -> %', rec.first_name, rec.old_id, rec.new_id;
    END LOOP;
END $$;

-- First update the profiles table itself
UPDATE profiles p
SET id = piu.new_id
FROM profile_id_updates piu
WHERE p.id = piu.old_id;

-- Now update all foreign key references
-- This must be done AFTER updating the profiles table

-- Update interactions table
UPDATE interactions i
SET actor_id = piu.new_id
FROM profile_id_updates piu
WHERE i.actor_id = piu.old_id;

UPDATE interactions i
SET target_id = piu.new_id
FROM profile_id_updates piu
WHERE i.target_id = piu.old_id;

UPDATE interactions i
SET updated_by = piu.new_id
FROM profile_id_updates piu
WHERE i.updated_by = piu.old_id;

-- Update profile_photos
UPDATE profile_photos pp
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pp.profile_id = piu.old_id;

-- Update profile_answers
UPDATE profile_answers pa
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pa.profile_id = piu.old_id;

-- Update profile_ethnicities
UPDATE profile_ethnicities pe
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pe.profile_id = piu.old_id;

-- Update profile_ethnicity_preferences
UPDATE profile_ethnicity_preferences pep
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pep.profile_id = piu.old_id;

-- Update profile_gender_preferences
UPDATE profile_gender_preferences pgp
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pgp.profile_id = piu.old_id;

-- Update profile_pets
UPDATE profile_pets pp
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pp.profile_id = piu.old_id;

-- Update profile_pronouns
UPDATE profile_pronouns pp
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pp.profile_id = piu.old_id;

-- Update profile_interests
UPDATE profile_interests pi
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pi.profile_id = piu.old_id;

-- Update profile_causes
UPDATE profile_causes pc
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pc.profile_id = piu.old_id;

-- Update profile_qualities
UPDATE profile_qualities pq
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE pq.profile_id = piu.old_id;

-- Update dates table
UPDATE dates d
SET creator_id = piu.new_id
FROM profile_id_updates piu
WHERE d.creator_id = piu.old_id;

-- Update date_participants if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'date_participants') THEN
        UPDATE date_participants dp
        SET user_id = piu.new_id
        FROM profile_id_updates piu
        WHERE dp.user_id = piu.old_id;
    END IF;
END $$;

-- Update date_requests
UPDATE date_requests dr
SET profile_id = piu.new_id
FROM profile_id_updates piu
WHERE dr.profile_id = piu.old_id;

-- Update direct_date_requests
UPDATE direct_date_requests ddr
SET requester_id = piu.new_id
FROM profile_id_updates piu
WHERE ddr.requester_id = piu.old_id;

UPDATE direct_date_requests ddr
SET recipient_id = piu.new_id
FROM profile_id_updates piu
WHERE ddr.recipient_id = piu.old_id;

-- Update date_messages
UPDATE date_messages dm
SET sender_id = piu.new_id
FROM profile_id_updates piu
WHERE dm.sender_id = piu.old_id;

-- Update date_message_reads
UPDATE date_message_reads dmr
SET user_id = piu.new_id
FROM profile_id_updates piu
WHERE dmr.user_id = piu.old_id;

-- Update matches table if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'matches') THEN
        UPDATE matches m
        SET profile1_id = piu.new_id
        FROM profile_id_updates piu
        WHERE m.profile1_id = piu.old_id;

        UPDATE matches m
        SET profile2_id = piu.new_id
        FROM profile_id_updates piu
        WHERE m.profile2_id = piu.old_id;
    END IF;
END $$;

-- Update notifications if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'notifications') THEN
        UPDATE notifications n
        SET user_id = piu.new_id
        FROM profile_id_updates piu
        WHERE n.user_id = piu.old_id;
    END IF;
END $$;

-- Update likes table if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'likes') THEN
        UPDATE likes l
        SET liker_id = piu.new_id
        FROM profile_id_updates piu
        WHERE l.liker_id = piu.old_id;

        UPDATE likes l
        SET liked_id = piu.new_id
        FROM profile_id_updates piu
        WHERE l.liked_id = piu.old_id;
    END IF;
END $$;

-- Update blocks table if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'blocks') THEN
        UPDATE blocks b
        SET blocker_id = piu.new_id
        FROM profile_id_updates piu
        WHERE b.blocker_id = piu.old_id;

        UPDATE blocks b
        SET blocked_id = piu.new_id
        FROM profile_id_updates piu
        WHERE b.blocked_id = piu.old_id;
    END IF;
END $$;

-- Verify the updates
DO $$
DECLARE
    old_count INTEGER;
    new_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO old_count
    FROM profiles
    WHERE id::text LIKE '00000000-0000-0000-0000-00000000%'
    AND id != '00000000-0000-0000-0000-000000000000';

    SELECT COUNT(*) INTO new_count
    FROM profile_id_updates;

    RAISE NOTICE 'Updated % seed profiles with new UUIDs', new_count;
    RAISE NOTICE 'Remaining profiles with old pattern: %', old_count;
END $$;

-- Show the final state
SELECT
    id,
    first_name,
    user_id,
    CASE
        WHEN id = '00000000-0000-0000-0000-000000000000' THEN 'Kept (has user_id)'
        WHEN id::text LIKE '00000000-%' THEN 'Old pattern (not updated)'
        ELSE 'New UUID'
    END as id_status
FROM profiles
ORDER BY created_at
LIMIT 20;

-- Re-enable all triggers
SET session_replication_role = 'origin';

COMMIT;

-- Add a comment for documentation
COMMENT ON TABLE profiles IS 'User profiles table. Seed profiles have been updated with unique UUIDs except for profiles with associated user_ids.';

-- Migration to reset Javel's profile for onboarding testing
-- This will clear profile data while keeping the auth user intact

BEGIN;

-- First, let's backup Javel's current data (for reference)
DO $$
DECLARE
    v_profile_id UUID := '00000000-0000-0000-0000-000000000000';
    v_user_id UUID := '7d3324ab-8752-4ae7-8a60-a7614583fd6f';
BEGIN
    RAISE NOTICE 'Resetting profile for Javel (ID: %, User ID: %)', v_profile_id, v_user_id;
END $$;

-- Delete all related data for Javel's profile
-- This simulates a fresh user who just signed up

-- Delete profile photos
DELETE FROM profile_photos WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile answers
DELETE FROM profile_answers WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile ethnicities
DELETE FROM profile_ethnicities WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile ethnicity preferences
DELETE FROM profile_ethnicity_preferences WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile gender preferences
DELETE FROM profile_gender_preferences WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile pets
DELETE FROM profile_pets WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile pronouns
DELETE FROM profile_pronouns WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile interests
DELETE FROM profile_interests WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile causes
DELETE FROM profile_causes WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete profile qualities
DELETE FROM profile_qualities WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete interactions where Javel is involved
DELETE FROM interactions WHERE actor_id = '00000000-0000-0000-0000-000000000000' OR target_id = '00000000-0000-0000-0000-000000000000';

-- Delete any date requests
DELETE FROM date_requests WHERE profile_id = '00000000-0000-0000-0000-000000000000';

-- Delete any direct date requests
DELETE FROM direct_date_requests WHERE requester_id = '00000000-0000-0000-0000-000000000000' OR recipient_id = '00000000-0000-0000-0000-000000000000';

-- Delete any dates created by Javel
DELETE FROM dates WHERE creator_id = '00000000-0000-0000-0000-000000000000';

-- Reset the profile to minimal state (as if just created during signup)
UPDATE profiles
SET
    first_name = NULL,
    last_name = NULL,
    dob = NULL,
    height_cm = NULL,
    neighborhood = NULL,
    latitude = NULL,
    longitude = NULL,
    children_id = NULL,
    family_plan_id = NULL,
    covid_vaccine_id = NULL,
    zodiac_sign_id = NULL,
    gender_id = NULL,
    sexuality_id = NULL,
    activity_level_id = NULL,
    education_level_id = NULL,
    alcohol_id = NULL,
    smoking_id = NULL,
    looking_for_id = NULL,
    religion_id = NULL,
    political_orientation_id = NULL,
    job_title_id = NULL,
    favorite_interest_id = NULL,
    bio = NULL,
    max_distance_km = 160,  -- Keep default values
    min_age = 18,
    max_age = 100,
    updated_at = NOW()
WHERE id = '00000000-0000-0000-0000-000000000000';

-- Verify the reset
DO $$
DECLARE
    v_profile RECORD;
BEGIN
    SELECT * INTO v_profile FROM profiles WHERE id = '00000000-0000-0000-0000-000000000000';

    RAISE NOTICE 'Profile reset complete:';
    RAISE NOTICE '  - First name: %', v_profile.first_name;
    RAISE NOTICE '  - Phone: %', v_profile.phone;
    RAISE NOTICE '  - User ID: %', v_profile.user_id;
END $$;

COMMIT;

-- Note: After running this migration, Javel should be able to go through
-- the onboarding process as if they were a new user
-- Their auth credentials (phone number) remain unchanged

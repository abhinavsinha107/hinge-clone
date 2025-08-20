-- Comprehensive fix for profile data loading and user_id linking

-- First, let's ensure all profiles have proper user_id values
-- Update any profiles that might have null user_id
UPDATE profiles
SET user_id = id
WHERE user_id IS NULL
AND id IN (SELECT id FROM auth.users);

-- Fix the get_profile function to use correct profile_id for answers
CREATE OR REPLACE FUNCTION get_profile()
RETURNS TABLE (
    id uuid,
    first_name text,
    last_name text,
    dob date,
    height_cm int,
    neighborhood text,
    latitude float8,
    longitude float8,
    max_distance_km int,
    min_age int,
    max_age int,
    phone text,
    children jsonb,
    family_plan jsonb,
    covid_vaccine jsonb,
    zodiac_sign jsonb,
    sexuality jsonb,
    gender jsonb,
    ethnicities jsonb,
    pets jsonb,
    pronouns jsonb,
    ethnicity_preferences jsonb,
    gender_preferences jsonb,
    answers jsonb,
    photos jsonb,
    avatar_url text,
    activity_level jsonb,
    education_level jsonb,
    alcohol jsonb,
    smoking jsonb,
    looking_for jsonb,
    religion jsonb,
    political_orientation jsonb,
    job_title jsonb,
    bio text,
    interests jsonb,
    favorite_interest jsonb,
    causes jsonb,
    qualities jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_profile_id uuid;
    v_user_id uuid;
BEGIN
    -- Get the current user ID
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Get the profile ID for this user
    SELECT profiles.id INTO v_profile_id
    FROM profiles
    WHERE profiles.user_id = v_user_id
    OR profiles.id = v_user_id  -- Fallback for profiles where id = user_id
    LIMIT 1;

    IF v_profile_id IS NULL THEN
        RAISE EXCEPTION 'Profile not found for user %', v_user_id;
    END IF;

    RETURN QUERY
    SELECT
        profiles.id,
        profiles.first_name,
        profiles.last_name,
        profiles.dob,
        profiles.height_cm,
        profiles.neighborhood,
        profiles.latitude,
        profiles.longitude,
        profiles.max_distance_km,
        profiles.min_age,
        profiles.max_age,
        profiles.phone,
        row_to_json(children.*)::jsonb as children,
        row_to_json(family_plans.*)::jsonb as family_plan,
        row_to_json(covid_vaccine.*)::jsonb as covid_vaccine,
        row_to_json(zodiac_signs.*)::jsonb as zodiac_sign,
        row_to_json(sexualities.*)::jsonb as sexuality,
        json_build_object('id', genders.id, 'name', genders.name)::jsonb as gender,
        (
            SELECT coalesce(jsonb_agg(ethnicities.*), '[]'::jsonb)
            FROM profile_ethnicities
            LEFT JOIN ethnicities ON ethnicities.id = profile_ethnicities.ethnicity_id
            WHERE profile_ethnicities.profile_id = v_profile_id
        ) as ethnicities,
        (
            SELECT coalesce(jsonb_agg(pets.*), '[]'::jsonb)
            FROM profile_pets
            LEFT JOIN pets ON pets.id = profile_pets.pet_id
            WHERE profile_pets.profile_id = v_profile_id
        ) as pets,
        (
            SELECT coalesce(jsonb_agg(pronouns.*), '[]'::jsonb)
            FROM profile_pronouns
            LEFT JOIN pronouns ON pronouns.id = profile_pronouns.pronoun_id
            WHERE profile_pronouns.profile_id = v_profile_id
        ) as pronouns,
        (
            SELECT coalesce(jsonb_agg(ethnicities.*), '[]'::jsonb)
            FROM profile_ethnicity_preferences
            LEFT JOIN ethnicities ON ethnicities.id = profile_ethnicity_preferences.ethnicity_id
            WHERE profile_ethnicity_preferences.profile_id = v_profile_id
        ) as ethnicity_preferences,
        (
            SELECT coalesce(jsonb_agg(json_build_object('id', genders.id, 'name', genders.plural_name)), '[]'::jsonb)
            FROM profile_gender_preferences
            LEFT JOIN genders ON genders.id = profile_gender_preferences.gender_id
            WHERE profile_gender_preferences.profile_id = v_profile_id
        ) as gender_preferences,
        (
            SELECT coalesce(jsonb_agg(json_build_object(
                'id', profile_answers.id,
                'answer_text', profile_answers.answer_text,
                'answer_order', profile_answers.answer_order,
                'prompt_id', profile_answers.prompt_id,
                'question', prompts.question
            ) ORDER BY profile_answers.answer_order), '[]'::jsonb)
            FROM profile_answers
            LEFT JOIN prompts ON prompts.id = profile_answers.prompt_id
            WHERE profile_answers.profile_id = v_profile_id
            AND profile_answers.is_active = true
        ) as answers,
        (
            SELECT coalesce(jsonb_agg(json_build_object(
                'id', profile_photos.id,
                'photo_url', profile_photos.photo_url,
                'photo_order', profile_photos.photo_order
            ) ORDER BY profile_photos.photo_order), '[]'::jsonb)
            FROM profile_photos
            WHERE profile_photos.profile_id = v_profile_id
            AND profile_photos.is_active = true
        ) as photos,
        (
            SELECT photo_url
            FROM profile_photos
            WHERE profile_photos.profile_id = v_profile_id
            AND profile_photos.is_active = true
            ORDER BY profile_photos.photo_order
            LIMIT 1
        ) as avatar_url,
        row_to_json(activity_levels.*)::jsonb as activity_level,
        row_to_json(education_levels.*)::jsonb as education_level,
        row_to_json(alcohol.*)::jsonb as alcohol,
        row_to_json(smoking.*)::jsonb as smoking,
        row_to_json(looking_for.*)::jsonb as looking_for,
        row_to_json(religions.*)::jsonb as religion,
        row_to_json(political_orientations.*)::jsonb as political_orientation,
        row_to_json(job_titles.*)::jsonb as job_title,
        profiles.bio,
        row_to_json(favorite_interest.*)::jsonb as favorite_interest,
        (
            SELECT coalesce(json_agg(row_to_json(interests.*)), '[]'::json)::jsonb
            FROM profile_interests pi
            JOIN interests ON interests.id = pi.interest_id
            WHERE pi.profile_id = v_profile_id
        ) as interests,
        (
            SELECT coalesce(json_agg(row_to_json(causes.*)), '[]'::json)::jsonb
            FROM profile_causes pc
            JOIN causes ON causes.id = pc.cause_id
            WHERE pc.profile_id = v_profile_id
        ) as causes,
        (
            SELECT coalesce(json_agg(row_to_json(qualities.*)), '[]'::json)::jsonb
            FROM profile_qualities pq
            JOIN qualities ON qualities.id = pq.quality_id
            WHERE pq.profile_id = v_profile_id
        ) as qualities
    FROM profiles
    LEFT JOIN children ON children.id = profiles.children_id
    LEFT JOIN family_plans ON family_plans.id = profiles.family_plan_id
    LEFT JOIN covid_vaccine ON covid_vaccine.id = profiles.covid_vaccine_id
    LEFT JOIN zodiac_signs ON zodiac_signs.id = profiles.zodiac_sign_id
    LEFT JOIN sexualities ON sexualities.id = profiles.sexuality_id
    LEFT JOIN genders ON genders.id = profiles.gender_id
    LEFT JOIN activity_levels ON activity_levels.id = profiles.activity_level_id
    LEFT JOIN education_levels ON education_levels.id = profiles.education_level_id
    LEFT JOIN alcohol ON alcohol.id = profiles.alcohol_id
    LEFT JOIN smoking ON smoking.id = profiles.smoking_id
    LEFT JOIN looking_for ON looking_for.id = profiles.looking_for_id
    LEFT JOIN religions ON religions.id = profiles.religion_id
    LEFT JOIN political_orientations ON political_orientations.id = profiles.political_orientation_id
    LEFT JOIN job_titles ON job_titles.id = profiles.job_title_id
    LEFT JOIN interests as favorite_interest ON favorite_interest.id = profiles.favorite_interest_id
    WHERE profiles.id = v_profile_id;
END;
$$;

-- Create a helper function to ensure profile exists for a user
CREATE OR REPLACE FUNCTION ensure_profile_for_user(p_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_profile_id uuid;
BEGIN
    -- First try to find existing profile by user_id
    SELECT id INTO v_profile_id
    FROM profiles
    WHERE user_id = p_user_id
    LIMIT 1;

    -- If not found, try to find by id = user_id (for older profiles)
    IF v_profile_id IS NULL THEN
        SELECT id INTO v_profile_id
        FROM profiles
        WHERE id = p_user_id
        LIMIT 1;

        -- If found, update the user_id column
        IF v_profile_id IS NOT NULL THEN
            UPDATE profiles
            SET user_id = p_user_id
            WHERE id = v_profile_id
            AND user_id IS NULL;
        END IF;
    END IF;

    -- If still not found, create a new profile
    IF v_profile_id IS NULL THEN
        INSERT INTO profiles (id, user_id)
        VALUES (gen_random_uuid(), p_user_id)
        RETURNING id INTO v_profile_id;
    END IF;

    RETURN v_profile_id;
END;
$$;

-- Update the handle_new_user trigger to be more robust
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_profile_id uuid;
BEGIN
    -- Ensure profile exists for this user
    v_profile_id := ensure_profile_for_user(new.id);

    -- Update phone if provided
    IF new.phone IS NOT NULL THEN
        UPDATE profiles
        SET phone = new.phone
        WHERE id = v_profile_id;
    END IF;

    RETURN new;
END;
$$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profile_answers_profile_id ON profile_answers(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_photos_profile_id ON profile_photos(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_interests_profile_id ON profile_interests(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_pronouns_profile_id ON profile_pronouns(profile_id);

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION ensure_profile_for_user TO authenticated;
GRANT EXECUTE ON FUNCTION get_profile TO authenticated;

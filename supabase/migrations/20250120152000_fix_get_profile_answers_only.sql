-- Fix the hardcoded profile_id bug in get_profile function
-- This only changes the profile_answers query to use the correct profile_id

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
DECLARE profile_id uuid;
BEGIN

SELECT profiles.id INTO profile_id
FROM profiles WHERE user_id = auth.uid();

IF profile_id IS NULL THEN
  RAISE EXCEPTION 'profile not found for user %', auth.uid();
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
  WHERE profile_ethnicities.profile_id = profiles.id
) as ethnicities,
(
  SELECT coalesce(jsonb_agg(pets.*), '[]'::jsonb)
  FROM profile_pets
  LEFT JOIN pets ON pets.id = profile_pets.pet_id
  WHERE profile_pets.profile_id = profiles.id
) as pets,
(
  SELECT coalesce(jsonb_agg(pronouns.*), '[]'::jsonb)
  FROM profile_pronouns
  LEFT JOIN pronouns ON pronouns.id = profile_pronouns.pronoun_id
  WHERE profile_pronouns.profile_id = profiles.id
) as pronouns,
(
  SELECT coalesce(jsonb_agg(ethnicities.*), '[]'::jsonb)
  FROM profile_ethnicity_preferences
  LEFT JOIN ethnicities ON ethnicities.id = profile_ethnicity_preferences.ethnicity_id
  WHERE profile_ethnicity_preferences.profile_id = profiles.id
) as ethnicity_preferences,
(
  SELECT coalesce(jsonb_agg(json_build_object('id', genders.id, 'name', genders.plural_name)), '[]'::jsonb)
  FROM profile_gender_preferences
  LEFT JOIN genders ON genders.id = profile_gender_preferences.gender_id
  WHERE profile_gender_preferences.profile_id = profiles.id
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
  WHERE profile_answers.profile_id = profiles.id AND profile_answers.is_active = true
) as answers,
(
  SELECT coalesce(jsonb_agg(json_build_object(
    'id', profile_photos.id,
    'photo_url', profile_photos.photo_url,
    'photo_order', profile_photos.photo_order
  ) ORDER BY profile_photos.photo_order), '[]'::jsonb)
  FROM profile_photos
  WHERE profile_photos.profile_id = profiles.id AND profile_photos.is_active = true
) as photos,
(
  SELECT photo_url
  FROM profile_photos
  WHERE profile_photos.profile_id = profiles.id AND profile_photos.is_active = true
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
  WHERE pi.profile_id = profiles.id
) as interests,
(
  SELECT coalesce(json_agg(row_to_json(causes.*)), '[]'::json)::jsonb
  FROM profile_causes pc
  JOIN causes ON causes.id = pc.cause_id
  WHERE pc.profile_id = profiles.id
) as causes,
(
  SELECT coalesce(json_agg(row_to_json(qualities.*)), '[]'::json)::jsonb
  FROM profile_qualities pq
  JOIN qualities ON qualities.id = pq.quality_id
  WHERE pq.profile_id = profiles.id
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
WHERE profiles.id = profile_id;
END;
$$;

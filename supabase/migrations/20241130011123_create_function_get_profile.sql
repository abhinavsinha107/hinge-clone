create or replace function get_profile()
returns table (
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
language plpgsql
security definer
as $$
declare profile_id uuid;
begin

select profiles.id into profile_id
from profiles where user_id = auth.uid();

if profile_id is null then
  raise exception 'profile not found for user %', auth.uid();
end if;

return query
select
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
  select coalesce(jsonb_agg(ethnicities.*), '[]'::jsonb) 
  from profile_ethnicities
  left join ethnicities on ethnicities.id = profile_ethnicities.ethnicity_id
  where profile_ethnicities.profile_id = profiles.id
) as ethnicities,
(
  select coalesce(jsonb_agg(pets.*), '[]'::jsonb) 
  from profile_pets
  left join pets on pets.id = profile_pets.pet_id
  where profile_pets.profile_id = profiles.id
) as pets,
(
  select coalesce(jsonb_agg(pronouns.*), '[]'::jsonb) 
  from profile_pronouns
  left join pronouns on pronouns.id = profile_pronouns.pronoun_id
  where profile_pronouns.profile_id = profiles.id
) as pronouns,
(
  select coalesce(jsonb_agg(ethnicities.*), '[]'::jsonb) 
  from profile_ethnicity_preferences
  left join ethnicities on ethnicities.id = profile_ethnicity_preferences.ethnicity_id
  where profile_ethnicity_preferences.profile_id = profiles.id
) as ethnicity_preferences,
(
  select coalesce(jsonb_agg(json_build_object('id', genders.id, 'name', genders.plural_name)), '[]'::jsonb) 
  from profile_gender_preferences
  left join genders on genders.id = profile_gender_preferences.gender_id
  where profile_gender_preferences.profile_id = profiles.id
) as gender_preferences,
(
  select coalesce(jsonb_agg(json_build_object(
    'id', profile_answers.id,
    'answer_text', profile_answers.answer_text,
    'answer_order', profile_answers.answer_order,
    'prompt_id', profile_answers.prompt_id,
    'question', prompts.question
  ) order by profile_answers.answer_order), '[]'::jsonb)
  from profile_answers
  left join prompts on prompts.id = profile_answers.prompt_id
  where profile_answers.profile_id = '00000000-0000-0000-0000-000000000000' and profile_answers.is_active = true
) as answers,
(
  select coalesce(jsonb_agg(json_build_object(
    'id', profile_photos.id,
    'photo_url', profile_photos.photo_url,
    'photo_order', profile_photos.photo_order
  ) order by profile_photos.photo_order), '[]'::jsonb)
  from profile_photos
  where profile_photos.profile_id = profiles.id and profile_photos.is_active = true
) as photos,
(
  select photo_url
  from profile_photos
  where profile_photos.profile_id = profiles.id and profile_photos.is_active = true
  order by profile_photos.photo_order
  limit 1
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
  select coalesce(json_agg(row_to_json(interests.*)), '[]'::json)::jsonb
  from profile_interests pi
  join interests on interests.id = pi.interest_id
  where pi.profile_id = profiles.id
) as interests,
(
  select coalesce(json_agg(row_to_json(causes.*)), '[]'::json)::jsonb
  from profile_causes pc
  join causes on causes.id = pc.cause_id
  where pc.profile_id = profiles.id
) as causes,
(
  select coalesce(json_agg(row_to_json(qualities.*)), '[]'::json)::jsonb
  from profile_qualities pq
  join qualities on qualities.id = pq.quality_id
  where pq.profile_id = profiles.id
) as qualities
from profiles
left join children on children.id = profiles.children_id
left join family_plans on family_plans.id = profiles.family_plan_id
left join covid_vaccine on covid_vaccine.id = profiles.covid_vaccine_id
left join zodiac_signs on zodiac_signs.id = profiles.zodiac_sign_id
left join sexualities on sexualities.id = profiles.sexuality_id
left join genders on genders.id = profiles.gender_id
left join activity_levels on activity_levels.id = profiles.activity_level_id
left join education_levels on education_levels.id = profiles.education_level_id
left join alcohol on alcohol.id = profiles.alcohol_id
left join smoking on smoking.id = profiles.smoking_id
left join looking_for on looking_for.id = profiles.looking_for_id
left join religions on religions.id = profiles.religion_id
left join political_orientations on political_orientations.id = profiles.political_orientation_id
left join job_titles on job_titles.id = profiles.job_title_id
left join interests as favorite_interest on favorite_interest.id = profiles.favorite_interest_id
where profiles.id = profile_id;
end;
$$;
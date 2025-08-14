create extension postgis with schema "extensions";

alter table profiles
add column location geography
generated always as (st_point(longitude, latitude))
stored;

create index profiles_geo_index
on public.profiles
using gist (location);

create or replace function get_profiles(
  page_size integer
)
returns table (
  id uuid,
  first_name text,
  age integer,
  height_cm integer,
  neighborhood text,
  children text,
  family_plan text,
  covid_vaccine text,
  zodiac_sign text,
  gender text, 
  sexuality text, 
  ethnicities text[], 
  pets text[], 
  pronouns text[], 
  photos jsonb, 
  answers jsonb
)
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  current_profile profiles%rowtype;
  like_status int := 2;
  match_status int := 4;
  unmatch_status int := 5;
  review_status int := 6;
begin

select profiles.id into v_profile_id 
from profiles where profiles.user_id = auth.uid();
  
if v_profile_id is null then
  raise exception 'profile not found for user %', auth.uid();
end if;

select * into current_profile 
from profiles where profiles.id = v_profile_id;

return query
with filtered_profiles as (
  select p.*
  from profiles p
  where p.id <> v_profile_id
    -- Basic compatibility filters
    and extract(year from age(p.dob)) between current_profile.min_age and current_profile.max_age
    and extract(year from age(current_profile.dob)) between p.min_age and p.max_age
    and st_dwithin(p.location, current_profile.location, current_profile.max_distance_km * 1000)
    -- MUTUAL GENDER COMPATIBILITY: Both users must be interested in each other's gender
    and exists (
      select 1 from profile_gender_preferences pgp_current
      where pgp_current.profile_id = v_profile_id 
      and pgp_current.gender_id = p.gender_id
    )
    and exists (
      select 1 from profile_gender_preferences pgp_target
      where pgp_target.profile_id = p.id 
      and pgp_target.gender_id = current_profile.gender_id
    )
    -- MUTUAL ETHNICITY COMPATIBILITY (if preferences are set)
    and (
      -- If current user has ethnicity preferences, target must match at least one
      not exists (select 1 from profile_ethnicity_preferences where profile_id = v_profile_id)
      or exists (
        select 1 from profile_ethnicity_preferences pep_current
        join profile_ethnicities pe_target on pe_target.ethnicity_id = pep_current.ethnicity_id
        where pep_current.profile_id = v_profile_id 
        and pe_target.profile_id = p.id
      )
    )
    and (
      -- If target user has ethnicity preferences, current user must match at least one
      not exists (select 1 from profile_ethnicity_preferences where profile_id = p.id)
      or exists (
        select 1 from profile_ethnicity_preferences pep_target
        join profile_ethnicities pe_current on pe_current.ethnicity_id = pep_target.ethnicity_id
        where pep_target.profile_id = p.id 
        and pe_current.profile_id = v_profile_id
      )
    )
)
select
  p.id,
  p.first_name,
  extract(year from age(p.dob))::int as age,
  p.height_cm,
  p.neighborhood,
  children.name as children,
  family_plans.name as family_plan,
  covid_vaccine.name as covid_vaccine,
  zodiac_signs.name as zodiac_sign,
  genders.name as gender,
  sexualities.name as sexuality,
  (
    select coalesce(array_agg(ethnicities.name), '{}')
    from profile_ethnicities
    left join ethnicities on ethnicities.id = profile_ethnicities.ethnicity_id
    where profile_ethnicities.profile_id = p.id
  ) as ethnicities,
  (
    select coalesce(array_agg(pets.name), '{}')
    from profile_pets
    left join pets on pets.id = profile_pets.pet_id
    where profile_pets.profile_id = p.id
  ) as pets,
  (
    select coalesce(array_agg(pronouns.name), '{}')
    from profile_pronouns
    left join pronouns on pronouns.id = profile_pronouns.pronoun_id
    where profile_pronouns.profile_id = p.id
  ) as pronouns,
  (
    select coalesce(jsonb_agg(json_build_object(
      'id', profile_photos.id, 
      'photo_url', profile_photos.photo_url, 
      'photo_order', profile_photos.photo_order
    ) order by profile_photos.photo_order)::jsonb, '[]'::jsonb ) 
    from profile_photos
    where profile_photos.profile_id = p.id and profile_photos.is_active = true
  ) as photos,
  (
    select coalesce(jsonb_agg(json_build_object(
      'id', profile_answers.id, 
      'answer_text', profile_answers.answer_text, 
      'answer_order', profile_answers.answer_order, 
      'question', prompts.question
    ) order by profile_answers.answer_order)::jsonb, '[]'::jsonb ) 
    from profile_answers
    left join prompts on prompts.id = profile_answers.prompt_id
    where profile_answers.profile_id = p.id and profile_answers.is_active = true
  ) as answers
from filtered_profiles p
left join children on children.id = p.children_id
left join family_plans on family_plans.id = p.family_plan_id
left join covid_vaccine on covid_vaccine.id = p.covid_vaccine_id
left join zodiac_signs on zodiac_signs.id = p.zodiac_sign_id
left join genders on genders.id = p.gender_id
left join sexualities on sexualities.id = p.sexuality_id
left join interactions i_cp on i_cp.target_id = p.id and i_cp.actor_id = v_profile_id
left join interactions i_p on i_p.target_id = v_profile_id and i_p.actor_id = p.id
where 
  -- Don't show profiles we've already interacted with (except for review/unmatch which can be reshown)
  (i_cp.status_id is null or i_cp.status_id in (review_status, unmatch_status))
  -- Don't show profiles who have already liked/matched us (to prevent duplicate interactions)
  and (i_p.status_id is null or i_p.status_id not in (like_status, match_status))
order by random() -- Randomize the order for better discovery experience
limit get_profiles.page_size;
end;
$$;
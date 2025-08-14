-- Create function to get available dates for users to browse and request to join
-- Implements visibility rules:
-- - 1-on-1 dates: Only visible to users matching creator's gender preferences
-- - Group dates (Small Group: 4 people, Large Group: 6 people): Visible to all users regardless of gender

create or replace function get_available_dates()
returns table (
  id uuid,
  creator_id uuid,
  date_type_id integer,
  venue_type_id integer,
  venue_id integer,
  description text,
  date_time timestamptz,
  max_participants integer,
  current_participants integer,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  date_type_name varchar(100),
  date_type_emoji varchar(10),
  venue_type_name text,
  venue_type_emoji text,
  venue_name varchar(200),
  city_name varchar(100),
  creator_first_name text,
  request_status text
)
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_user_gender_id integer;
begin
  -- Get the current user's profile ID and gender info
  select p.id, p.gender_id 
  into v_profile_id, v_user_gender_id
  from profiles p 
  where p.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  return query
  select 
    d.id,
    d.creator_id,
    d.date_type_id,
    d.venue_type_id,
    d.venue_id,
    d.description,
    d.date_time,
    d.max_participants,
    d.current_participants,
    d.status,
    d.created_at,
    d.updated_at,
    dt.name as date_type_name,
    dt.emoji as date_type_emoji,
    vt.name as venue_type_name,
    vt.emoji as venue_type_emoji,
    v.name as venue_name,
    c.name as city_name,
    creator_p.first_name as creator_first_name,
    coalesce(dr.status, 'none') as request_status
  from dates d
  left join date_types dt on d.date_type_id = dt.id
  left join venue_types vt on d.venue_type_id = vt.id
  left join venues v on d.venue_id = v.id
  left join cities c on v.city_id = c.id
  left join profiles creator_p on d.creator_id = creator_p.id
  left join date_requests dr on d.id = dr.date_id and dr.profile_id = v_profile_id
  where 
    -- Exclude user's own dates
    d.creator_id != v_profile_id
    -- Only show active dates
    and d.status = 'active'
    -- Only show future dates
    and d.date_time > now()
    -- Only show dates where user has no request, pending request, or rejected request (exclude accepted)
    and (dr.status is null or dr.status in ('pending', 'rejected'))
    -- Apply visibility rules based on date type
    and (
      -- Group dates (Small Group: 4 people, Large Group: 6 people) are visible to everyone
      (d.max_participants >= 4)
      or
      -- 1-on-1 dates (2 people) are only visible if user matches creator's gender preference
      (
        d.max_participants = 2 
        and exists (
          -- Check if the current user's gender is in the creator's gender preferences
          select 1 
          from profile_gender_preferences pgp
          where pgp.profile_id = creator_p.id
          and pgp.gender_id = v_user_gender_id
        )
      )
    )
  order by d.created_at desc;
end;
$$;

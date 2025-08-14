-- Create function to get user's created dates with all related data
create or replace function get_my_dates()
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
  creator_first_name text
)
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
begin
  -- Get the user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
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
    creator_p.first_name as creator_first_name
  from dates d
  left join date_types dt on d.date_type_id = dt.id
  left join venue_types vt on d.venue_type_id = vt.id
  left join venues v on d.venue_id = v.id
  left join cities c on v.city_id = c.id
  left join profiles creator_p on d.creator_id = creator_p.id
  where d.creator_id = v_profile_id
  order by d.date_time asc;
end;
$$;

-- Create function to get detailed information about a specific date
-- Including creator info and participants list
create or replace function get_date_details(p_date_id uuid)
returns json
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_date_info json;
  v_participants json;
  v_result json;
begin
  -- Get the current user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Get date information with creator details
  select json_build_object(
    'id', d.id,
    'description', d.description,
    'date_time', d.date_time,
    'max_participants', d.max_participants,
    'current_participants', d.current_participants,
    'status', d.status,
    'created_at', d.created_at,
    'updated_at', d.updated_at,
    'date_types', json_build_object(
      'name', dt.name,
      'emoji', dt.emoji
    ),
    'venue_types', json_build_object(
      'name', vt.name,
      'emoji', vt.emoji
    ),
    'venues', json_build_object(
      'name', v.name,
      'cities', json_build_object(
        'name', c.name
      )
    ),
    'profiles', json_build_object(
      'id', creator_p.id,
      'first_name', creator_p.first_name,
      'photos', case 
        when exists (
          select 1 from profile_photos ph 
          where ph.profile_id = creator_p.id and ph.is_active = true
        ) then 
          json_build_array(
            json_build_object('url', (
              select ph.photo_url
              from profile_photos ph
              where ph.profile_id = creator_p.id
              and ph.is_active = true
              order by ph.photo_order
              limit 1
            ))
          )
        else '[]'::json
      end
    )
  ) into v_date_info
  from dates d
  left join date_types dt on d.date_type_id = dt.id
  left join venue_types vt on d.venue_type_id = vt.id
  left join venues v on d.venue_id = v.id
  left join cities c on v.city_id = c.id
  left join profiles creator_p on d.creator_id = creator_p.id
  where d.id = p_date_id;
  
  if v_date_info is null then
    raise exception 'Date not found with ID %', p_date_id;
  end if;
  
  -- Get participants (accepted requests)
  select coalesce(
    json_agg(
      json_build_object(
        'profiles', json_build_object(
          'id', p.id,
          'first_name', p.first_name,
          'photos', case 
            when exists (
              select 1 from profile_photos ph 
              where ph.profile_id = p.id and ph.is_active = true
            ) then 
              json_build_array(
                json_build_object('url', (
                  select ph.photo_url
                  from profile_photos ph
                  where ph.profile_id = p.id
                  and ph.is_active = true
                  order by ph.photo_order
                  limit 1
                ))
              )
            else '[]'::json
          end
        )
      )
    ),
    '[]'::json
  ) into v_participants
  from date_requests dr
  join profiles p on dr.profile_id = p.id
  where dr.date_id = p_date_id
  and dr.status = 'accepted';
  
  -- Combine date info and participants
  select json_build_object(
    'date', v_date_info,
    'participants', v_participants
  ) into v_result;
  
  return v_result;
end;
$$;

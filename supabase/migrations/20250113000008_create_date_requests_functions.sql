-- Create function to send a join request for a date
create or replace function send_join_request(p_date_id uuid)
returns json
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_date_exists boolean;
  v_already_requested boolean;
  v_date_full boolean;
  v_is_creator boolean;
  v_request_id uuid;
begin
  -- Get the current user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Check if date exists and is active
  select exists(
    select 1 from dates 
    where id = p_date_id 
    and status = 'active' 
    and date_time > now()
  ) into v_date_exists;
  
  if not v_date_exists then
    raise exception 'Date not found or not available for requests';
  end if;
  
  -- Check if user is the creator of this date
  select exists(
    select 1 from dates 
    where id = p_date_id 
    and creator_id = v_profile_id
  ) into v_is_creator;
  
  if v_is_creator then
    raise exception 'Cannot request to join your own date';
  end if;
  
  -- Check if date is full
  select exists(
    select 1 from dates 
    where id = p_date_id 
    and current_participants >= max_participants
  ) into v_date_full;
  
  if v_date_full then
    raise exception 'Date is already at full capacity';
  end if;
  
  -- Check if user has already requested or been accepted
  select exists(
    select 1 from date_requests 
    where date_id = p_date_id 
    and profile_id = v_profile_id
    and status in ('pending', 'accepted')
  ) into v_already_requested;
  
  if v_already_requested then
    raise exception 'You have already requested to join this date';
  end if;
  
  -- Insert the request
  insert into date_requests (date_id, profile_id, status, created_at, updated_at)
  values (p_date_id, v_profile_id, 'pending', now(), now())
  returning id into v_request_id;
  
  return json_build_object(
    'success', true,
    'request_id', v_request_id,
    'message', 'Join request sent successfully'
  );
end;
$$;

-- Create function to get pending requests for a date (for date creators)
create or replace function get_date_requests(p_date_id uuid)
returns json
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_is_creator boolean;
  v_requests json;
begin
  -- Get the current user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Check if user is the creator of this date
  select exists(
    select 1 from dates 
    where id = p_date_id 
    and creator_id = v_profile_id
  ) into v_is_creator;
  
  if not v_is_creator then
    raise exception 'Only date creators can view requests for their dates';
  end if;
  
  -- Get all requests for this date
  select coalesce(
    json_agg(
      json_build_object(
        'id', dr.id,
        'status', dr.status,
        'created_at', dr.created_at,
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
      ) order by dr.created_at desc
    ),
    '[]'::json
  ) into v_requests
  from date_requests dr
  join profiles p on dr.profile_id = p.id
  where dr.date_id = p_date_id;
  
  return v_requests;
end;
$$;

-- Create function to manage date requests (accept/reject)
create or replace function manage_date_request(p_request_id uuid, p_action text)
returns json
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_date_id uuid;
  v_requester_id uuid;
  v_is_creator boolean;
  v_request_exists boolean;
  v_date_full boolean;
  v_current_participants integer;
  v_max_participants integer;
begin
  -- Validate action
  if p_action not in ('accept', 'reject') then
    raise exception 'Invalid action. Must be "accept" or "reject"';
  end if;
  
  -- Get the current user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Get request details
  select dr.date_id, dr.profile_id into v_date_id, v_requester_id
  from date_requests dr
  where dr.id = p_request_id
  and dr.status = 'pending';
  
  if v_date_id is null then
    raise exception 'Request not found or already processed';
  end if;
  
  -- Check if user is the creator of this date
  select exists(
    select 1 from dates 
    where id = v_date_id 
    and creator_id = v_profile_id
  ) into v_is_creator;
  
  if not v_is_creator then
    raise exception 'Only date creators can manage requests for their dates';
  end if;
  
  -- If accepting, check if date would become full
  if p_action = 'accept' then
    select current_participants, max_participants 
    into v_current_participants, v_max_participants
    from dates 
    where id = v_date_id;
    
    if v_current_participants >= v_max_participants then
      raise exception 'Cannot accept request - date is already at full capacity';
    end if;
  end if;
  
  -- Update the request status
  update date_requests 
  set status = p_action || 'ed', -- 'accepted' or 'rejected'
      updated_at = now()
  where id = p_request_id;
  
  -- If accepted, increment current_participants count
  if p_action = 'accept' then
    update dates 
    set current_participants = current_participants + 1,
        updated_at = now()
    where id = v_date_id;
  end if;
  
  return json_build_object(
    'success', true,
    'action', p_action,
    'message', case 
      when p_action = 'accept' then 'Request accepted successfully'
      else 'Request rejected successfully'
    end
  );
end;
$$;

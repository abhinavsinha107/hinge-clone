-- Create function to check if user has already sent a request for a specific date
create or replace function check_user_request_status(p_date_id uuid)
returns json
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_request_status text;
  v_request_id uuid;
begin
  -- Get the current user's profile ID
  select profiles.id into v_profile_id 
  from profiles 
  where profiles.user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Check if user has any request for this date
  select dr.status, dr.id 
  into v_request_status, v_request_id
  from date_requests dr
  where dr.date_id = p_date_id 
  and dr.profile_id = v_profile_id
  order by dr.created_at desc
  limit 1;
  
  return json_build_object(
    'has_request', v_request_status is not null,
    'status', v_request_status,
    'request_id', v_request_id
  );
end;
$$;

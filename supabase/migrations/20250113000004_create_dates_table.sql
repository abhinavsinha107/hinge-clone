-- Create dates table for the dating feature
-- This table stores all date events created by users

create table dates (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id        uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date_type_id      integer NOT NULL REFERENCES date_types(id),
  venue_type_id     integer NOT NULL REFERENCES venue_types(id),
  venue_id          integer NOT NULL REFERENCES venues(id),
  description       text, -- Personal message from creator
  date_time         timestamptz NOT NULL,
  max_participants  integer NOT NULL, -- Based on date type (2 for 1-on-1, 4 for small, 6 for large)
  current_participants integer NOT NULL DEFAULT 1, -- Creator counts as 1
  status            text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed')),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  
  -- Ensure date is in the future when created
  CHECK (date_time > created_at)
);

-- Create indexes for better query performance
create index dates_creator_id_idx on dates(creator_id);
create index dates_date_type_id_idx on dates(date_type_id);
create index dates_venue_id_idx on dates(venue_id);
create index dates_date_time_idx on dates(date_time);
create index dates_status_idx on dates(status);

-- Enable RLS
alter table dates enable row level security;

-- RLS Policies
-- Users can view dates based on visibility rules (will be handled in functions)
create policy "Users can view dates based on visibility rules" on dates
  for select using (true); -- Will be filtered by functions

-- Users can only create dates for themselves
create policy "Users can create dates for themselves" on dates
  for insert with check (
    creator_id in (
      select id from profiles where user_id = auth.uid()
    )
  );

-- Users can only update their own dates
create policy "Users can update their own dates" on dates
  for update using (
    creator_id in (
      select id from profiles where user_id = auth.uid()
    )
  );

-- Users can only delete their own dates
create policy "Users can delete their own dates" on dates
  for delete using (
    creator_id in (
      select id from profiles where user_id = auth.uid()
    )
  );

-- Create function to create a new date
create or replace function create_date(
  p_date_type_id integer,
  p_venue_type_id integer,
  p_venue_id integer,
  p_description text,
  p_date_time timestamptz
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_profile_id uuid;
  v_date_id uuid;
  v_max_participants integer;
begin
  -- Get the user's profile ID
  select id into v_profile_id 
  from profiles 
  where user_id = auth.uid();
  
  if v_profile_id is null then
    raise exception 'Profile not found for user %', auth.uid();
  end if;
  
  -- Determine max participants based on date type
  select 
    case 
      when name = '1-on-1' then 2
      when name = 'Small Group' then 4
      when name = 'Large Group' then 6
      else 2
    end into v_max_participants
  from date_types 
  where id = p_date_type_id;
  
  if v_max_participants is null then
    raise exception 'Invalid date type ID: %', p_date_type_id;
  end if;
  
  -- Validate that the date is in the future
  if p_date_time <= now() then
    raise exception 'Date must be in the future';
  end if;
  
  -- Create the date
  insert into dates (
    creator_id,
    date_type_id,
    venue_type_id,
    venue_id,
    description,
    date_time,
    max_participants
  ) values (
    v_profile_id,
    p_date_type_id,
    p_venue_type_id,
    p_venue_id,
    p_description,
    p_date_time,
    v_max_participants
  ) returning id into v_date_id;
  
  return v_date_id;
end;
$$;

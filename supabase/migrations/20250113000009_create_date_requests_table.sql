-- Create date_requests table for managing join requests to dates
-- This table stores all requests from users to join dates created by others

create table date_requests (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date_id     uuid NOT NULL REFERENCES dates(id) ON DELETE CASCADE,
  profile_id  uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  
  -- Ensure a user can only have one request per date
  UNIQUE(date_id, profile_id)
);

-- Create indexes for better query performance
create index date_requests_date_id_idx on date_requests(date_id);
create index date_requests_profile_id_idx on date_requests(profile_id);
create index date_requests_status_idx on date_requests(status);
create index date_requests_created_at_idx on date_requests(created_at);

-- Enable RLS
alter table date_requests enable row level security;

-- RLS Policies
-- Users can view requests for dates they created
create policy "Users can view requests for their dates" on date_requests
  for select using (
    date_id in (
      select id from dates where creator_id in (
        select id from profiles where user_id = auth.uid()
      )
    )
    or
    profile_id in (
      select id from profiles where user_id = auth.uid()
    )
  );

-- Users can create requests for dates (but not their own dates)
create policy "Users can create requests for dates" on date_requests
  for insert with check (
    profile_id in (
      select id from profiles where user_id = auth.uid()
    )
    and
    date_id not in (
      select id from dates where creator_id in (
        select id from profiles where user_id = auth.uid()
      )
    )
  );

-- Only date creators can update request status
create policy "Date creators can update request status" on date_requests
  for update using (
    date_id in (
      select id from dates where creator_id in (
        select id from profiles where user_id = auth.uid()
      )
    )
  );

-- Users can delete their own requests (withdraw), creators can delete any request for their dates
create policy "Users can delete requests" on date_requests
  for delete using (
    profile_id in (
      select id from profiles where user_id = auth.uid()
    )
    or
    date_id in (
      select id from dates where creator_id in (
        select id from profiles where user_id = auth.uid()
      )
    )
  );

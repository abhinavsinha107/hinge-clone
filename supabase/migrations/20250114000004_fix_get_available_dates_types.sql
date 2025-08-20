-- Fix type mismatch in get_available_dates function
-- Drop the existing function
DROP FUNCTION IF EXISTS get_available_dates();

-- Recreate with correct column types matching the actual database schema
CREATE OR REPLACE FUNCTION get_available_dates()
RETURNS TABLE (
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
  request_status text,
  date_type_name varchar(100),
  date_type_emoji varchar(10),
  venue_type_name varchar(100),
  venue_type_emoji varchar(10),
  venue_name varchar(100),
  city_name varchar(100),
  creator_first_name varchar(100)
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.creator_id,
    d.date_type_id,
    vt.id as venue_type_id,
    d.venue_id,
    d.description,
    d.date_time,
    d.max_participants,
    COALESCE(
      (SELECT COUNT(*)::integer
       FROM date_requests dr
       WHERE dr.date_id = d.id
       AND dr.status = 'accepted'),
      0
    ) as current_participants,
    d.status,
    d.created_at,
    d.updated_at,
    COALESCE(
      (SELECT dr.status
       FROM date_requests dr
       WHERE dr.date_id = d.id
       AND dr.profile_id = auth.uid()
       LIMIT 1),
      'none'
    ) as request_status,
    dt.name::varchar(100) as date_type_name,
    dt.emoji::varchar(10) as date_type_emoji,
    vt.name::varchar(100) as venue_type_name,
    vt.emoji::varchar(10) as venue_type_emoji,
    v.name::varchar(100) as venue_name,
    c.name::varchar(100) as city_name,
    p.first_name::varchar(100) as creator_first_name
  FROM dates d
  JOIN date_types dt ON d.date_type_id = dt.id
  JOIN venues v ON d.venue_id = v.id
  JOIN venue_types vt ON v.venue_type_id = vt.id
  JOIN cities c ON v.city_id = c.id
  JOIN profiles p ON d.creator_id = p.id
  WHERE d.creator_id != auth.uid()
    AND d.date_time > NOW()
    AND d.status = 'active'
    AND COALESCE(d.is_private, false) = false  -- Exclude private dates
    AND COALESCE(
      (SELECT COUNT(*)::integer
       FROM date_requests dr
       WHERE dr.date_id = d.id
       AND dr.status = 'accepted'),
      0
    ) < d.max_participants
  ORDER BY d.date_time ASC;
END;
$$;

-- Also fix get_my_dates function for consistency
DROP FUNCTION IF EXISTS get_my_dates();

CREATE OR REPLACE FUNCTION get_my_dates()
RETURNS TABLE (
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
  venue_type_name varchar(100),
  venue_type_emoji varchar(10),
  venue_name varchar(100),
  city_name varchar(100)
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.creator_id,
    d.date_type_id,
    vt.id as venue_type_id,
    d.venue_id,
    d.description,
    d.date_time,
    d.max_participants,
    COALESCE(
      (SELECT COUNT(*)::integer
       FROM date_requests dr
       WHERE dr.date_id = d.id
       AND dr.status = 'accepted'),
      0
    ) as current_participants,
    d.status,
    d.created_at,
    d.updated_at,
    dt.name::varchar(100) as date_type_name,
    dt.emoji::varchar(10) as date_type_emoji,
    vt.name::varchar(100) as venue_type_name,
    vt.emoji::varchar(10) as venue_type_emoji,
    v.name::varchar(100) as venue_name,
    c.name::varchar(100) as city_name
  FROM dates d
  JOIN date_types dt ON d.date_type_id = dt.id
  JOIN venues v ON d.venue_id = v.id
  JOIN venue_types vt ON v.venue_type_id = vt.id
  JOIN cities c ON v.city_id = c.id
  WHERE d.creator_id = auth.uid()
  ORDER BY d.date_time DESC;
END;
$$;

-- Also fix get_matched_dates function
DROP FUNCTION IF EXISTS get_matched_dates();

CREATE OR REPLACE FUNCTION get_matched_dates()
RETURNS TABLE (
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
  venue_type_name varchar(100),
  venue_type_emoji varchar(10),
  venue_name varchar(100),
  city_name varchar(100),
  creator_first_name varchar(100)
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.creator_id,
    d.date_type_id,
    vt.id as venue_type_id,
    d.venue_id,
    d.description,
    d.date_time,
    d.max_participants,
    COALESCE(
      (SELECT COUNT(*)::integer
       FROM date_requests dr
       WHERE dr.date_id = d.id
       AND dr.status = 'accepted'),
      0
    ) as current_participants,
    d.status,
    d.created_at,
    d.updated_at,
    dt.name::varchar(100) as date_type_name,
    dt.emoji::varchar(10) as date_type_emoji,
    vt.name::varchar(100) as venue_type_name,
    vt.emoji::varchar(10) as venue_type_emoji,
    v.name::varchar(100) as venue_name,
    c.name::varchar(100) as city_name,
    p.first_name::varchar(100) as creator_first_name
  FROM dates d
  JOIN date_types dt ON d.date_type_id = dt.id
  JOIN venues v ON d.venue_id = v.id
  JOIN venue_types vt ON v.venue_type_id = vt.id
  JOIN cities c ON v.city_id = c.id
  JOIN profiles p ON d.creator_id = p.id
  JOIN date_requests dr2 ON dr2.date_id = d.id
  WHERE dr2.profile_id = auth.uid()
    AND dr2.status = 'accepted'
    AND d.creator_id != auth.uid()
  ORDER BY d.date_time DESC;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_available_dates TO authenticated;
GRANT EXECUTE ON FUNCTION get_my_dates TO authenticated;
GRANT EXECUTE ON FUNCTION get_matched_dates TO authenticated;

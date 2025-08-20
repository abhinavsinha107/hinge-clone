-- Fix RLS policies to avoid infinite recursion and ensure proper profile access

-- First, drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view other profiles for matching" ON profiles;
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;

DROP POLICY IF EXISTS "Users can view own profile pronouns" ON profile_pronouns;
DROP POLICY IF EXISTS "Users can insert own profile pronouns" ON profile_pronouns;
DROP POLICY IF EXISTS "Users can update own profile pronouns" ON profile_pronouns;
DROP POLICY IF EXISTS "Users can delete own profile pronouns" ON profile_pronouns;

DROP POLICY IF EXISTS "Users can view own profile photos" ON profile_photos;
DROP POLICY IF EXISTS "Users can insert own profile photos" ON profile_photos;
DROP POLICY IF EXISTS "Users can update own profile photos" ON profile_photos;
DROP POLICY IF EXISTS "Users can delete own profile photos" ON profile_photos;

DROP POLICY IF EXISTS "Users can view own profile interests" ON profile_interests;
DROP POLICY IF EXISTS "Users can insert own profile interests" ON profile_interests;
DROP POLICY IF EXISTS "Users can update own profile interests" ON profile_interests;
DROP POLICY IF EXISTS "Users can delete own profile interests" ON profile_interests;

DROP POLICY IF EXISTS "Users can view own profile answers" ON profile_answers;
DROP POLICY IF EXISTS "Users can insert own profile answers" ON profile_answers;
DROP POLICY IF EXISTS "Users can update own profile answers" ON profile_answers;
DROP POLICY IF EXISTS "Users can delete own profile answers" ON profile_answers;

-- Ensure RLS is enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_pronouns ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_answers ENABLE ROW LEVEL SECURITY;

-- Simple profiles policies without recursion
CREATE POLICY "Users can view all profiles"
ON profiles FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = user_id OR auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
USING (auth.uid() = user_id OR auth.uid() = id)
WITH CHECK (auth.uid() = user_id OR auth.uid() = id);

-- Profile pronouns policies
CREATE POLICY "Users can view all profile pronouns"
ON profile_pronouns FOR SELECT
USING (true);

CREATE POLICY "Users can manage own profile pronouns - insert"
ON profile_pronouns FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_pronouns.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile pronouns - update"
ON profile_pronouns FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_pronouns.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile pronouns - delete"
ON profile_pronouns FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_pronouns.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

-- Profile photos policies
CREATE POLICY "Users can view all profile photos"
ON profile_photos FOR SELECT
USING (true);

CREATE POLICY "Users can manage own profile photos - insert"
ON profile_photos FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_photos.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile photos - update"
ON profile_photos FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_photos.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile photos - delete"
ON profile_photos FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_photos.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

-- Profile interests policies
CREATE POLICY "Users can view all profile interests"
ON profile_interests FOR SELECT
USING (true);

CREATE POLICY "Users can manage own profile interests - insert"
ON profile_interests FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_interests.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile interests - update"
ON profile_interests FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_interests.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile interests - delete"
ON profile_interests FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_interests.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

-- Profile answers policies
CREATE POLICY "Users can view all profile answers"
ON profile_answers FOR SELECT
USING (true);

CREATE POLICY "Users can manage own profile answers - insert"
ON profile_answers FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_answers.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile answers - update"
ON profile_answers FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_answers.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

CREATE POLICY "Users can manage own profile answers - delete"
ON profile_answers FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = profile_answers.profile_id
    AND (profiles.user_id = auth.uid() OR profiles.id = auth.uid())
  )
);

-- Ensure handle_new_user function creates profiles properly
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Create a new profile for the user if it doesn't exist
  INSERT INTO public.profiles (id, user_id, phone, created_at, updated_at)
  VALUES (
    COALESCE(new.id, gen_random_uuid()),
    new.id,
    new.phone,
    now(),
    now()
  )
  ON CONFLICT (id) DO UPDATE
  SET
    user_id = EXCLUDED.user_id,
    phone = COALESCE(profiles.phone, EXCLUDED.phone),
    updated_at = now();

  RETURN new;
END;
$$;

-- Ensure the trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Fix any existing profiles that might have null user_id
UPDATE profiles
SET user_id = id
WHERE user_id IS NULL
AND EXISTS (SELECT 1 FROM auth.users WHERE auth.users.id = profiles.id);

-- Grant permissions
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON profile_pronouns TO authenticated;
GRANT ALL ON profile_photos TO authenticated;
GRANT ALL ON profile_interests TO authenticated;
GRANT ALL ON profile_answers TO authenticated;

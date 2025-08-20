-- Fix RLS policies for profiles and related tables

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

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

DROP POLICY IF EXISTS "Users can view other profiles for matching" ON profiles;

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_pronouns ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_answers ENABLE ROW LEVEL SECURITY;

-- Profiles table policies
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (
  auth.uid() = user_id OR
  auth.uid() = id OR
  id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK (
  auth.uid() = user_id OR
  auth.uid() = id
);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (
  auth.uid() = user_id OR
  auth.uid() = id OR
  id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
)
WITH CHECK (
  auth.uid() = user_id OR
  auth.uid() = id OR
  id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
);

-- Profile pronouns policies
CREATE POLICY "Users can view own profile pronouns"
ON profile_pronouns FOR SELECT
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can insert own profile pronouns"
ON profile_pronouns FOR INSERT
WITH CHECK (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can update own profile pronouns"
ON profile_pronouns FOR UPDATE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can delete own profile pronouns"
ON profile_pronouns FOR DELETE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

-- Profile photos policies
CREATE POLICY "Users can view own profile photos"
ON profile_photos FOR SELECT
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can insert own profile photos"
ON profile_photos FOR INSERT
WITH CHECK (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can update own profile photos"
ON profile_photos FOR UPDATE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can delete own profile photos"
ON profile_photos FOR DELETE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

-- Profile interests policies
CREATE POLICY "Users can view own profile interests"
ON profile_interests FOR SELECT
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can insert own profile interests"
ON profile_interests FOR INSERT
WITH CHECK (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can update own profile interests"
ON profile_interests FOR UPDATE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can delete own profile interests"
ON profile_interests FOR DELETE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

-- Profile answers policies
CREATE POLICY "Users can view own profile answers"
ON profile_answers FOR SELECT
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can insert own profile answers"
ON profile_answers FOR INSERT
WITH CHECK (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can update own profile answers"
ON profile_answers FOR UPDATE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

CREATE POLICY "Users can delete own profile answers"
ON profile_answers FOR DELETE
USING (
  profile_id IN (
    SELECT id FROM profiles
    WHERE user_id = auth.uid() OR id = auth.uid()
  )
);

-- Also ensure the user can view other profiles for matching
CREATE POLICY "Users can view other profiles for matching"
ON profiles FOR SELECT
USING (true); -- This allows viewing all profiles, you may want to restrict this based on your app's logic

-- Grant necessary permissions
GRANT ALL ON profiles TO authenticated;
GRANT ALL ON profile_pronouns TO authenticated;
GRANT ALL ON profile_photos TO authenticated;
GRANT ALL ON profile_interests TO authenticated;
GRANT ALL ON profile_answers TO authenticated;

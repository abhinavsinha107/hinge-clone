# Running Onboarding Migration Instructions

## Overview

This guide explains how to apply the onboarding progress tracking migration to fix the issue where users lose their progress when quitting the app during onboarding.

## Prerequisites

- Supabase CLI installed (`npm install -g supabase`)
- Access to the Supabase project
- Database connection credentials

## Migration Files

The following migration needs to be applied:
- `20250119000002_create_onboarding_progress_tracker.sql` - Creates the progress tracking table

## Steps to Apply Migration

### Option 1: Using Supabase CLI (Recommended)

1. Navigate to your project directory:
   ```bash
   cd Mobile-App/hinge-clone
   ```

2. Link your project (if not already linked):
   ```bash
   npx supabase link --project-ref <your-project-ref>
   ```

3. Run the migration:
   ```bash
   npx supabase db push
   ```

### Option 2: Manual Application via Supabase Dashboard

1. Go to your Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy the contents of `supabase/migrations/20250119000002_create_onboarding_progress_tracker.sql`
4. Paste and run the SQL in the editor

### Option 3: Direct Database Connection

If you have direct database access:

```bash
psql -h <your-db-host> -U postgres -d postgres -f supabase/migrations/20250119000002_create_onboarding_progress_tracker.sql
```

## Verification

After running the migration, verify it was successful:

1. Check that the table was created:
   ```sql
   SELECT * FROM information_schema.tables 
   WHERE table_name = 'onboarding_progress';
   ```

2. Check that the functions were created:
   ```sql
   SELECT routine_name FROM information_schema.routines 
   WHERE routine_schema = 'public' 
   AND routine_name IN (
     'update_onboarding_progress',
     'get_onboarding_progress',
     'complete_onboarding',
     'clear_onboarding_progress'
   );
   ```

3. Test the functions:
   ```sql
   -- Test saving progress
   SELECT update_onboarding_progress(3, ARRAY['welcome', 'first-name', 'birthday']);
   
   -- Test retrieving progress
   SELECT * FROM get_onboarding_progress();
   ```

## Rollback (if needed)

If you need to rollback the migration:

```sql
-- Drop functions
DROP FUNCTION IF EXISTS public.update_onboarding_progress CASCADE;
DROP FUNCTION IF EXISTS public.get_onboarding_progress CASCADE;
DROP FUNCTION IF EXISTS public.complete_onboarding CASCADE;
DROP FUNCTION IF EXISTS public.clear_onboarding_progress CASCADE;
DROP FUNCTION IF EXISTS public.update_onboarding_progress_timestamp CASCADE;

-- Drop trigger
DROP TRIGGER IF EXISTS update_onboarding_progress_timestamp ON public.onboarding_progress;

-- Drop table
DROP TABLE IF EXISTS public.onboarding_progress CASCADE;
```

## Troubleshooting

### Error: "Could not find the 'pronouns' column"

This error occurs because the app is trying to save pronouns directly to the profiles table, but pronouns are stored in a separate junction table. The fix has been implemented in the code to save pronouns to the `profile_pronouns` table instead.

### Error: Permission denied

Make sure the authenticated role has proper permissions:
```sql
GRANT ALL ON public.onboarding_progress TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;
```

### Progress not saving

1. Check if user is authenticated
2. Verify RLS policies are enabled
3. Check browser console for network errors
4. Ensure AsyncStorage is not full

## Testing the Fix

1. Start the onboarding process
2. Fill out 3-4 steps
3. Force quit the app
4. Reopen the app and login
5. You should resume at the same step with all data intact

## Monitoring

Monitor the success of the fix by checking:

```sql
-- Count of users with saved progress
SELECT COUNT(*) FROM onboarding_progress WHERE completed_at IS NULL;

-- Average step where users are
SELECT AVG(current_step) FROM onboarding_progress;

-- Users who completed onboarding
SELECT COUNT(*) FROM onboarding_progress WHERE completed_at IS NOT NULL;
```

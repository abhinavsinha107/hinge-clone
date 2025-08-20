-- Check profile_pronouns table constraints and fix duplicate key issues
-- This file helps diagnose and fix the "duplicate key value violates unique constraint" error

-- ============================================
-- 1. CHECK TABLE STRUCTURE
-- ============================================

-- Get table structure and constraints
SELECT
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name = 'profile_pronouns'
ORDER BY ordinal_position;

-- Check all constraints on the table
SELECT
    conname AS constraint_name,
    contype AS constraint_type,
    pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'public.profile_pronouns'::regclass;

-- Check indexes
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename = 'profile_pronouns';

-- ============================================
-- 2. CHECK PRIMARY KEY
-- ============================================

-- Get primary key columns
SELECT
    kcu.column_name,
    tc.constraint_name
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
WHERE tc.constraint_type = 'PRIMARY KEY'
AND tc.table_schema = 'public'
AND tc.table_name = 'profile_pronouns';

-- ============================================
-- 3. CHECK EXISTING DATA
-- ============================================

-- Check for existing records for a specific user
SELECT * FROM profile_pronouns
WHERE profile_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

-- Check for any duplicate records
SELECT
    profile_id,
    COUNT(*) as count
FROM profile_pronouns
GROUP BY profile_id
HAVING COUNT(*) > 1;

-- ============================================
-- 4. DIAGNOSE THE ISSUE
-- ============================================

-- The error "duplicate key value violates unique constraint profile_pronouns_pkey"
-- suggests that profile_id is the primary key (or part of it)
-- This means each user can only have ONE pronoun record

-- Check if this is correct
SELECT
    a.attname,
    format_type(a.atttypid, a.atttypmod) AS data_type
FROM pg_index i
JOIN pg_attribute a ON a.attrelid = i.indrelid
    AND a.attnum = ANY(i.indkey)
WHERE i.indrelid = 'public.profile_pronouns'::regclass
AND i.indisprimary;

-- ============================================
-- 5. FIX OPTIONS
-- ============================================

-- Option 1: If profile_id is the only primary key, use ON CONFLICT
-- This is the recommended approach for PostgreSQL
/*
INSERT INTO profile_pronouns (profile_id, pronoun_id)
VALUES ('cc780494-00b4-477b-92e2-519108ec51fa', 1)
ON CONFLICT (profile_id)
DO UPDATE SET pronoun_id = EXCLUDED.pronoun_id;
*/

-- Option 2: Delete before insert (not recommended, can cause race conditions)
/*
DELETE FROM profile_pronouns WHERE profile_id = 'cc780494-00b4-477b-92e2-519108ec51fa';
INSERT INTO profile_pronouns (profile_id, pronoun_id) VALUES ('cc780494-00b4-477b-92e2-519108ec51fa', 1);
*/

-- Option 3: Use a transaction with proper locking
/*
BEGIN;
    -- Lock the row to prevent concurrent modifications
    SELECT * FROM profile_pronouns WHERE profile_id = 'cc780494-00b4-477b-92e2-519108ec51fa' FOR UPDATE;

    -- Delete existing
    DELETE FROM profile_pronouns WHERE profile_id = 'cc780494-00b4-477b-92e2-519108ec51fa';

    -- Insert new
    INSERT INTO profile_pronouns (profile_id, pronoun_id) VALUES ('cc780494-00b4-477b-92e2-519108ec51fa', 1);
COMMIT;
*/

-- ============================================
-- 6. CHECK IF MULTIPLE PRONOUNS SHOULD BE ALLOWED
-- ============================================

-- If users should be able to have multiple pronouns, the table structure needs to change
-- Current structure likely has profile_id as PRIMARY KEY
-- Should be: PRIMARY KEY (profile_id, pronoun_id) for composite key

-- To check current structure and recreate with composite key:
/*
-- First, backup existing data
CREATE TABLE profile_pronouns_backup AS SELECT * FROM profile_pronouns;

-- Drop the table
DROP TABLE profile_pronouns;

-- Recreate with composite primary key
CREATE TABLE profile_pronouns (
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    pronoun_id INTEGER NOT NULL REFERENCES pronouns(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (profile_id, pronoun_id)
);

-- Restore data
INSERT INTO profile_pronouns (profile_id, pronoun_id)
SELECT DISTINCT profile_id, pronoun_id FROM profile_pronouns_backup;

-- Drop backup
DROP TABLE profile_pronouns_backup;
*/

-- ============================================
-- 7. RECOMMENDED SOLUTION FOR YOUR APP
-- ============================================

-- Since the app seems to expect one pronoun per user, use UPSERT:
-- This is what should be in your Supabase client code:

/*
const { data, error } = await supabase
  .from('profile_pronouns')
  .upsert(
    { profile_id: userId, pronoun_id: pronounId },
    { onConflict: 'profile_id' }
  );
*/

-- Or in raw SQL:
/*
INSERT INTO profile_pronouns (profile_id, pronoun_id)
VALUES ($1, $2)
ON CONFLICT (profile_id)
DO UPDATE SET
    pronoun_id = EXCLUDED.pronoun_id,
    updated_at = CURRENT_TIMESTAMP;
*/

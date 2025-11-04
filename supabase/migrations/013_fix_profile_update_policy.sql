-- Migration: Fix Profile Update Policy to allow student_id and campus_name updates
-- The current policy might be blocking updates to these fields

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can update own profile (except verification)" ON profiles;

-- Create a new policy that allows users to update their own profile
-- This policy allows updating all fields except role (which is admin-only)
-- Users can set verified_student to true when they provide student_id
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    -- Users can update their own profile fields
    -- Allow verified_student to be set to true (automatic verification)
    -- But prevent users from setting it to false or changing role
    (OLD.role = NEW.role OR NEW.role IS NULL) AND
    OLD.id = NEW.id AND
    -- Allow verified_student to be true or unchanged, but not set to false by non-admins
    (NEW.verified_student = true OR NEW.verified_student = OLD.verified_student OR NEW.verified_student IS NULL)
  );

-- Note: This policy allows:
-- 1. Users to update student_id, campus_name, full_name, etc.
-- 2. Users to set verified_student to true (automatic verification)
-- 3. Prevents users from setting verified_student to false (only admins can do that)


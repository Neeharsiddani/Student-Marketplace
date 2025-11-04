-- Migration: Add security for student verification
-- Only admins can update verified_student field

-- Drop the existing policy that allows users to update their own profile completely
-- We need to restrict verified_student updates to admins only
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Policy: Users can update their own profile BUT NOT verified_student
CREATE POLICY "Users can update own profile (except verification)"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    -- Prevent users from updating verified_student, role, or id
    (OLD.verified_student = NEW.verified_student OR NEW.verified_student IS NULL) AND
    (OLD.role = NEW.role OR NEW.role IS NULL) AND
    OLD.id = NEW.id
  );

-- Policy: Admins can update verified_student and role fields
CREATE POLICY "Admins can update student verification"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Add function to check if user is verified before posting products
CREATE OR REPLACE FUNCTION check_verified_student()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = NEW.seller_id AND verified_student = true
  ) THEN
    RAISE EXCEPTION 'Only verified students can post products. Please complete your profile and wait for verification.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to enforce verification before product insertion
DROP TRIGGER IF EXISTS enforce_verified_student ON products;
CREATE TRIGGER enforce_verified_student
  BEFORE INSERT ON products
  FOR EACH ROW
  EXECUTE FUNCTION check_verified_student();



-- Migration: Fix Storage RLS Policies for Profile Pictures
-- This ensures users can upload profile pictures to their avatar folder

-- Drop existing policies if they exist (to recreate them)
DROP POLICY IF EXISTS "Users can upload to their own folder" ON storage.objects;
DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;

-- Policy 1: Allow authenticated users to upload images to their own folder
-- This allows uploads to: {userId}/avatar/{filename} or {userId}/{productId}/{filename} or {userId}/temp/{filename}
CREATE POLICY "Users can upload to their own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Policy 2: Allow public read access to all images
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- Policy 3: Allow users to update their own images
CREATE POLICY "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
)
WITH CHECK (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Policy 4: Allow users to delete their own images
CREATE POLICY "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Note: The profiles table policy should already allow avatar_url updates
-- If you're still getting RLS errors on profiles table, verify:
-- 1. The policy "Users can update own profile (except verification)" exists
-- 2. The policy allows updating avatar_url field
-- 3. You're authenticated and updating your own profile

-- Migration: Create storage bucket for product images and avatars
-- This creates the bucket if it doesn't exist

-- Note: Supabase doesn't support creating buckets via SQL directly
-- Buckets must be created via the Supabase Dashboard or Storage API
-- This migration ensures the policies are in place

-- First, ensure the bucket exists (this must be done manually in Supabase Dashboard):
-- 1. Go to Supabase Dashboard > Storage
-- 2. Click "New bucket"
-- 3. Name: product-images
-- 4. Public: Yes (checked)
-- 5. File size limit: 10485760 (10MB)
-- 6. Allowed MIME types: image/*
-- 7. Click "Create bucket"

-- Storage policies for the bucket
-- These policies control access to the bucket

-- Policy 1: Allow authenticated users to upload images to their own folder
CREATE POLICY IF NOT EXISTS "Users can upload to their own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Policy 2: Allow public read access to all images
CREATE POLICY IF NOT EXISTS "Public can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- Policy 3: Allow users to update their own images
CREATE POLICY IF NOT EXISTS "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Policy 4: Allow users to delete their own images
CREATE POLICY IF NOT EXISTS "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Note: If the bucket doesn't exist, create it manually in Supabase Dashboard
-- The policies will work once the bucket is created



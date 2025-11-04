-- Migration: Create Supabase Storage bucket for product images
-- This migration sets up the storage bucket and policies

-- Note: Storage buckets are created via Supabase Dashboard or Storage API
-- This SQL file documents the bucket setup and policies

-- BUCKET SETUP (Run these in Supabase Dashboard > Storage):
-- 1. Go to Storage section
-- 2. Create a new bucket named: product-images
-- 3. Make it PUBLIC (so images are accessible via public URLs)
-- 4. Enable file size restrictions (optional, recommend 10MB max)

-- RLS POLICIES FOR STORAGE
-- These policies control who can upload/read/delete images

-- Allow authenticated users to upload images to their own folder
-- Path pattern: {userId}/temp/{filename} or {userId}/{productId}/{filename}
CREATE POLICY IF NOT EXISTS "Users can upload to their own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Allow public read access to all images
CREATE POLICY IF NOT EXISTS "Public can view product images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- Allow users to update/delete their own images
CREATE POLICY IF NOT EXISTS "Users can update their own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

CREATE POLICY IF NOT EXISTS "Users can delete their own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (storage.foldername(name))[1] = (auth.uid())::text
);

-- Note: If policies fail, create them manually in Supabase Dashboard:
-- 1. Go to Storage > product-images bucket > Policies
-- 2. Create policies with the same logic as above



# Create Storage Bucket for Profile Pictures

## Problem
You're getting a "Bucket not found" error when uploading profile pictures. This means the Supabase storage bucket doesn't exist yet.

## Solution

### Step 1: Create the Storage Bucket

1. Go to your **Supabase Dashboard**
2. Navigate to **Storage** in the left sidebar
3. Click **"New bucket"** button
4. Configure the bucket:
   - **Name**: `product-images`
   - **Public bucket**: ✅ **Enable** (check this box - images need to be publicly accessible)
   - **File size limit**: `10485760` (10MB) - optional but recommended
   - **Allowed MIME types**: `image/*` - optional but recommended
5. Click **"Create bucket"**

### Step 2: Verify Storage Policies

The storage policies should already be set up by migration `011_create_storage_bucket_programmatic.sql`. If they're not working, you can verify them:

1. Go to **Storage** > **product-images** bucket
2. Click on **"Policies"** tab
3. You should see 4 policies:
   - "Users can upload to their own folder" (INSERT)
   - "Public can view product images" (SELECT)
   - "Users can update their own images" (UPDATE)
   - "Users can delete their own images" (DELETE)

If policies are missing, you can create them manually or run the migration again.

### Step 3: Test

After creating the bucket, try uploading a profile picture again. It should work now!

## Alternative: Use a Different Bucket Name

If you prefer to use a different bucket name (e.g., `avatars`), you can:
1. Create the bucket with your preferred name
2. Update the code in `components/profile/ProfileOverview.tsx` to use your bucket name
3. Update the storage policies to match your bucket name

## Troubleshooting

- **Error: "Bucket not found"** → Bucket doesn't exist, create it using Step 1
- **Error: "Permission denied"** → Storage policies not set up correctly, check Step 2
- **Error: "File too large"** → Increase file size limit in bucket settings



# 🚀 Quick Fix: Create Storage Bucket (5 minutes)

## The Problem
You're seeing: `Storage bucket "product-images" not found`

This means the Supabase storage bucket hasn't been created yet.

## The Solution (3 Simple Steps)

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **"Storage"** in the left sidebar

### Step 2: Create the Bucket
1. Click the **"+ New bucket"** button (top right)
2. Fill in the form:
   ```
   Name: product-images
   Public bucket: ✅ CHECK THIS BOX (very important!)
   File size limit: 10485760 (or leave empty)
   Allowed MIME types: image/* (or leave empty)
   ```
3. Click **"Create bucket"**

### Step 3: Verify It Works
1. Go back to your profile page
2. Try uploading a profile picture
3. It should work now! ✅

## That's It!

Once the bucket is created, profile picture uploads will work immediately. No code changes needed.

## Need Help?

If you still see errors after creating the bucket:
- Make sure the bucket name is exactly `product-images` (lowercase, with hyphen)
- Make sure "Public bucket" is checked
- Refresh your browser page
- Check the browser console for any other errors

## Why This Happens

Supabase storage buckets must be created manually through the dashboard. They can't be created automatically via code for security reasons.



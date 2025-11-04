# 🖼️ Supabase Storage Setup Guide

This guide will help you set up Supabase Storage for product images, migrating from base64 storage to proper file storage.

## Why Migrate?

- **90% smaller database payloads** - Images stored as URLs instead of base64
- **Faster page loads** - Especially on mobile devices
- **Better scalability** - Handle thousands of products easily
- **CDN benefits** - Supabase Storage uses CDN for fast delivery

---

## Step 1: Create Storage Bucket

1. Go to your **Supabase Dashboard**
2. Navigate to **Storage** section (left sidebar)
3. Click **"New bucket"**
4. Configure:
   - **Name**: `product-images`
   - **Public bucket**: ✅ **Enable** (so images are publicly accessible)
   - **File size limit**: `10485760` (10MB) - optional but recommended
   - **Allowed MIME types**: `image/*` - optional
5. Click **"Create bucket"**

---

## Step 2: Set Up Storage Policies

Go to your bucket → **Policies** tab and create these policies:

### Policy 1: Public Read Access
- **Name**: "Public can view product images"
- **Allowed operation**: SELECT
- **Target roles**: `public`
- **Policy definition**:
```sql
bucket_id = 'product-images'
```

### Policy 2: Authenticated Upload
- **Name**: "Users can upload to their own folder"
- **Allowed operation**: INSERT
- **Target roles**: `authenticated`
- **Policy definition**:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

### Policy 3: Authenticated Update
- **Name**: "Users can update their own images"
- **Allowed operation**: UPDATE
- **Target roles**: `authenticated`
- **Policy definition**:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

### Policy 4: Authenticated Delete
- **Name**: "Users can delete their own images"
- **Allowed operation**: DELETE
- **Target roles**: `authenticated`
- **Policy definition**:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

---

## Step 3: Run Migration (Optional)

If you want to use SQL to set up policies:

1. Go to **SQL Editor** in Supabase Dashboard
2. Run the contents of `supabase/migrations/006_create_storage_bucket.sql`

**Note**: Some storage operations require the dashboard, so the SQL migration may need manual policy creation.

---

## Step 4: Test Upload

1. Create a new product listing
2. Upload an image
3. Check Storage bucket - you should see files in `{userId}/temp/` or `{userId}/{productId}/`
4. Verify image displays correctly on product page

---

## How It Works

### File Structure
```
product-images/
  ├── {userId}/
  │   ├── temp/
  │   │   └── {timestamp}-{random}.jpg  (temporary uploads)
  │   └── {productId}/
  │       └── {timestamp}-{random}.jpg  (permanent images)
```

### Upload Flow
1. User selects image
2. Image is compressed client-side
3. Uploaded to `{userId}/temp/` folder
4. Product is created
5. Images moved to `{userId}/{productId}/` folder
6. Database stores public URLs (not base64)

### Backward Compatibility
- Old base64 images continue to work
- New uploads go to storage
- Both formats display correctly

---

## Troubleshooting

### "Bucket not found" error
- Make sure bucket is named exactly `product-images`
- Check bucket exists in Storage section

### "Permission denied" error
- Verify storage policies are set correctly
- Check user is authenticated
- Ensure bucket is public for read access

### Images not displaying
- Check browser console for CORS errors
- Verify public URLs are correct
- Check bucket is set to public

### Upload fails silently
- Falls back to base64 automatically
- Check browser console for errors
- Verify file size is under limit

---

## Migration Complete! 🎉

Your marketplace now uses Supabase Storage for images. Benefits:
- ✅ Faster page loads
- ✅ Smaller database size
- ✅ Better mobile experience
- ✅ Scalable for thousands of products

Old base64 images will continue to work, but new uploads will use storage!



# Fix RLS (Row Level Security) Error

## The Problem
You're seeing: `new row violates row-level security policy`

This happens when Supabase RLS policies block an operation (usually storage uploads or database updates).

## Quick Fix

### Step 1: Run the Migration

1. Go to your **Supabase Dashboard**
2. Click **"SQL Editor"** in the left sidebar
3. Click **"New query"**
4. Copy and paste the contents of `supabase/migrations/012_fix_storage_rls_policies.sql`
5. Click **"Run"** (or press Ctrl+Enter)

### Step 2: Verify Storage Policies

1. Go to **Storage** > **product-images** bucket
2. Click on **"Policies"** tab
3. You should see 4 policies:
   - "Users can upload to their own folder" (INSERT)
   - "Public can view product images" (SELECT)
   - "Users can update their own images" (UPDATE)
   - "Users can delete their own images" (DELETE)

### Step 3: Verify Profiles Table Policy

1. Go to **Database** > **Tables** > **profiles**
2. Click on **"Policies"** tab
3. You should see:
   - "Users can view all profiles" (SELECT)
   - "Users can update own profile (except verification)" (UPDATE)
   - "Admins can update student verification" (UPDATE)

### Step 4: Test Again

Try uploading a profile picture again. It should work now!

## Alternative: Manual Policy Check

If the migration doesn't work, you can manually verify the policies:

### Storage Policies (in Supabase Dashboard > Storage > product-images > Policies)

**Policy 1: Users can upload**
- Operation: INSERT
- Target roles: authenticated
- Policy definition:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

**Policy 2: Public read**
- Operation: SELECT
- Target roles: public
- Policy definition:
```sql
bucket_id = 'product-images'
```

**Policy 3: Users can update**
- Operation: UPDATE
- Target roles: authenticated
- Policy definition:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

**Policy 4: Users can delete**
- Operation: DELETE
- Target roles: authenticated
- Policy definition:
```sql
bucket_id = 'product-images' AND
(storage.foldername(name))[1] = (auth.uid())::text
```

## Troubleshooting

- **Error persists**: Make sure you're logged in and authenticated
- **Still blocked**: Check browser console for more specific error details
- **Different table error**: The error might be for a different table (products, profiles, etc.)

## Common Causes

1. **Storage bucket not created** - Create the `product-images` bucket first
2. **Policies not set up** - Run the migration to create policies
3. **Wrong user context** - Make sure you're logged in as the correct user
4. **Policy syntax error** - Check the policy definitions match the format above



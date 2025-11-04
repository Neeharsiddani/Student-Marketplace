# Database Migration Guide - Efficiency Features

## Quick Fix for "Could not find the table 'public.favorites'" Error

You need to run the new migration to create the tables for the efficiency features.

## Steps to Run the Migration

### Step 1: Open Supabase SQL Editor

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query** (or use an existing query window)

### Step 2: Copy and Run the Migration

1. Open the file: `supabase/migrations/004_add_efficiency_features.sql` in your code editor
2. Copy **ALL** the contents of that file (from line 1 to the end)
3. Paste it into the SQL Editor in Supabase
4. Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`)

### Step 3: Verify Success

You should see:
- ✅ **Success. No rows returned** message
- No errors in red

### Step 4: Refresh Your Application

After running the migration:
1. Restart your Next.js dev server (stop with `Ctrl+C` and run `npm run dev` again)
2. Refresh your browser
3. Try liking an item again - it should work now!

## What This Migration Creates

The migration will create these new tables:
- ✅ `favorites` - For saving favorite products
- ✅ `offers` - For making offers on products  
- ✅ `reviews` - For product/seller reviews
- ✅ `notifications` - For in-app notifications
- ✅ `product_views` - For tracking product views

Plus:
- Adds `view_count` column to `products` table
- Creates indexes for better performance
- Sets up Row Level Security (RLS) policies
- Creates helper functions and triggers

## Alternative: Run via Command Line (if using Supabase CLI)

If you have Supabase CLI set up locally:

```bash
supabase db push
```

Or directly:

```bash
psql -h your-db-host -U postgres -d postgres -f supabase/migrations/004_add_efficiency_features.sql
```

## Troubleshooting

### Error: "relation already exists"
- This means some tables already exist. That's okay - the migration uses `IF NOT EXISTS` so it won't fail.
- Just continue and the new tables will be created.

### Error: "permission denied"
- Make sure you're logged in as the project owner or have database admin access
- Check that your Supabase API keys have the right permissions

### Error: "column already exists"
- If `view_count` already exists, that's fine - the migration will skip it.

## Need Help?

If you encounter any errors, copy the full error message and check:
1. The Supabase dashboard logs
2. The browser console for any client-side errors
3. Make sure all previous migrations (`001_initial_schema.sql`, `002_add_reason_for_selling.sql`, `003_admin_verification_security.sql`) have been run first



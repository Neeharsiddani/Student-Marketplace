# Quick Setup Guide

## Step 1: Install Dependencies
```bash
npm install
```

## Step 2: Set Up Supabase

1. Go to https://supabase.com and create a free account
2. Create a new project
3. Wait for the project to be ready
4. Go to **Settings** > **API** and copy:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **`anon` `public` key** - This is the "anon public" key listed under "Project API keys"
     - ⚠️ **Important**: Use the `anon public` key (safe for client-side), NOT the `service_role` key (secret, server-only)
     - The `anon` key is what you'll use in your `.env.local` file

## Step 3: Run Database Migrations

Run these migrations **in order**:

### Migration 1: Initial Schema
1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the entire contents of `supabase/migrations/001_initial_schema.sql`
4. Click **Run** (or press Ctrl+Enter)
5. You should see "Success. No rows returned"

### Migration 2: Reason for Selling
1. In the same SQL Editor, click **New Query**
2. Copy and paste the entire contents of `supabase/migrations/002_add_reason_for_selling.sql`
3. Click **Run**

### Migration 3: Admin Verification Security
1. Click **New Query**
2. Copy and paste the entire contents of `supabase/migrations/003_admin_verification_security.sql`
3. Click **Run**

### Migration 4: Efficiency Features (Favorites, Offers, Reviews, Notifications)
1. Click **New Query**
2. Copy and paste the entire contents of `supabase/migrations/004_add_efficiency_features.sql`
3. Click **Run**

**Important**: Run all migrations in order for the app to work correctly!

## Step 4: Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
```

**Where to find these:**
- In Supabase dashboard, go to **Settings** > **API**
- Copy the **Project URL** → use for `NEXT_PUBLIC_SUPABASE_URL`
- Copy the **`anon` `public`** key (under "Project API keys") → use for `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - It will look something like: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
  - ⚠️ Make sure you're using the `anon public` key, not the `service_role` secret key!

Replace the placeholder values with your actual Supabase credentials.

## Step 5: Create an Admin User (Optional)

After signing up as a regular user, you can make yourself an admin:

1. Go to Supabase dashboard > **Table Editor** > `profiles`
2. Find your user by email
3. Edit the `role` field and change it from `student` to `admin`
4. Save

## Step 6: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 7: Test the Application

1. **Sign Up**: Create a new account at `/auth/signup`
2. **Create Listing**: Go to `/dashboard/listings/new` and create a product
3. **Browse**: View products at `/products`
4. **Search**: Try searching for items
5. **Admin**: If you're an admin, moderate listings at `/admin`

## Troubleshooting

### Images not uploading?
Currently, images are stored as data URLs. For production, you'll want to:
1. Create a Supabase Storage bucket called `product-images`
2. Update `components/products/ProductForm.tsx` to upload to Supabase Storage instead

### Can't see products?
- Make sure products are set to `active` status (they start as `pending_moderation`)
- If you're an admin, approve them in `/admin`
- If you're not an admin, products will auto-approve after moderation

### Authentication not working?
- Check your `.env.local` file has correct Supabase credentials
- Make sure the migration ran successfully
- Check browser console for errors

## Next Steps

- Set up Supabase Storage for image uploads
- Enable Supabase Realtime for live chat updates
- Add email notifications
- Deploy to Vercel or similar platform

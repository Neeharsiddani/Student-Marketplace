# Database Setup Instructions

## Adding the `reason_for_selling` Column

If you're getting an error about the `reason_for_selling` column not existing, you need to add it to your Supabase database.

### Option 1: Using Supabase Dashboard (Easiest)

1. Go to your Supabase project dashboard
2. Navigate to **Table Editor** → **products** table
3. Click **Add Column**
4. Set the following:
   - **Name**: `reason_for_selling`
   - **Type**: `text`
   - **Is Nullable**: ✅ Yes (checked)
5. Click **Save**

### Option 2: Using SQL Editor

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Create a new query
4. Run this SQL:

```sql
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS reason_for_selling TEXT;
```

5. Click **Run** (or press Ctrl+Enter)

### Option 3: Using Migration File

If you're using Supabase CLI, run:

```bash
supabase db push
```

This will apply the migration file located at:
`supabase/migrations/002_add_reason_for_selling.sql`

---

**Note**: The application will work without this column - the "Why are you selling?" field will simply be ignored until you add the column. Once added, the feature will work automatically.



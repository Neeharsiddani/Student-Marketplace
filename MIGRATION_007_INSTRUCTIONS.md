# How to Run Migration 007 - Step by Step

## ⚠️ You Cannot Run the File Path as SQL!

You need to **copy the SQL contents** and paste them into Supabase SQL Editor.

---

## ✅ Correct Steps:

### Step 1: Open the SQL File
1. Open `supabase/migrations/007_add_new_features.sql` in your code editor (VS Code, Notepad++, etc.)
2. Select **ALL** the text in the file (Ctrl+A / Cmd+A)
3. Copy it (Ctrl+C / Cmd+C)

### Step 2: Go to Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New Query** (or use an existing query window)

### Step 3: Paste and Run
1. Paste the copied SQL into the SQL Editor (Ctrl+V / Cmd+V)
2. Click **Run** button (or press `Ctrl+Enter` / `Cmd+Enter`)
3. Wait for execution

### Step 4: Verify Success
You should see:
- ✅ **Success. No rows returned** (or similar success message)
- ✅ No red error messages

---

## 📋 What This Migration Creates

This migration will create:
- `reports` table - For reporting suspicious content
- `saved_searches` table - For saved search queries
- `price_history` table - For tracking price changes
- `follows` table - For following sellers
- `transactions` table - For purchase/sale history
- `collections` table - For custom wishlists
- `collection_items` table - Items in collections
- `user_badges` table - Achievement badges
- Adds columns to `products`: `reserved_status`, `reserved_until`, `reserved_by`
- Creates indexes for performance
- Sets up Row Level Security (RLS) policies
- Creates triggers for auto-tracking price changes and awarding badges

---

## 🔧 If You Get Errors

### Error: "relation already exists"
- Some tables might already exist - that's okay!
- The migration uses `IF NOT EXISTS` so it won't fail
- Just continue

### Error: "column already exists"
- If `reserved_status` already exists in `products`, that's fine
- The migration will skip it

### Error: "permission denied"
- Make sure you're logged in to Supabase dashboard
- You need admin/project owner access

### Error: "syntax error"
- Make sure you copied the ENTIRE file contents (all 291 lines)
- Don't copy just the file path!
- Check that you pasted SQL code, not file paths

---

## ✅ After Running Successfully

1. **Refresh your browser** if the app is running
2. **Restart your dev server** (stop with Ctrl+C, then `npm run dev`)
3. **Test the new features**:
   - Try following a seller
   - Check Analytics page
   - View Transaction History
   - Use Product Comparison
   - Try Dark Mode toggle

---

## 🆘 Still Having Issues?

If you continue to have problems:
1. Check the Supabase dashboard **Logs** section for detailed error messages
2. Make sure all previous migrations (001-006) have been run first
3. Try running the SQL in smaller chunks (split by sections)

---

**Remember**: Always copy the **SQL CONTENTS** from the file, not the file path! 📋



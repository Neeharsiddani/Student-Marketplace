-- Verification query to check if watching_price column exists
-- Run this to verify the migration was successful

-- Check if column exists
SELECT 
    column_name, 
    data_type, 
    column_default,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'favorites' 
    AND column_name = 'watching_price';

-- Check if index exists
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'favorites' 
    AND indexname = 'idx_favorites_watching_price';

-- Sample query to test the column (should return empty if no data, but shouldn't error)
SELECT 
    id,
    user_id,
    product_id,
    watching_price,
    created_at
FROM favorites
LIMIT 1;



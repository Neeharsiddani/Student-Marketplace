-- Test queries to verify price drop notification setup
-- Run these to check if everything is configured correctly

-- 1. Check if trigger exists
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_statement
FROM information_schema.triggers
WHERE trigger_name = 'trigger_price_drop_notification';

-- 2. Check if function exists
SELECT 
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_name = 'notify_price_drop';

-- 3. Check notifications table constraint
SELECT 
    constraint_name,
    check_clause
FROM information_schema.check_constraints
WHERE constraint_name = 'notifications_type_check';

-- 4. Check if you have watching_price enabled for any products
SELECT 
    f.id,
    f.user_id,
    f.product_id,
    f.watching_price,
    p.title,
    p.price,
    p.seller_id,
    profiles.full_name as user_name
FROM favorites f
JOIN products p ON p.id = f.product_id
JOIN profiles ON profiles.id = f.user_id
WHERE f.watching_price = true
ORDER BY f.created_at DESC
LIMIT 10;

-- 5. Check recent price history (to see if price was actually updated)
SELECT 
    ph.id,
    ph.product_id,
    p.title,
    ph.price,
    ph.changed_at
FROM price_history ph
JOIN products p ON p.id = ph.product_id
ORDER BY ph.changed_at DESC
LIMIT 10;

-- 6. Check recent notifications (to see if any were created)
SELECT 
    id,
    user_id,
    type,
    title,
    message,
    created_at,
    read_at
FROM notifications
WHERE type = 'price_drop'
ORDER BY created_at DESC
LIMIT 10;

-- 7. Manual test: Try to manually trigger a notification (replace with your product/user IDs)
-- This will help test if the function works
/*
DO $$
DECLARE
    test_product_id UUID := 'YOUR_PRODUCT_ID_HERE';
    test_user_id UUID := 'YOUR_USER_ID_HERE';
    old_price DECIMAL := 1000;
    new_price DECIMAL := 800;
BEGIN
    -- First, make sure user is watching
    INSERT INTO favorites (user_id, product_id, watching_price)
    VALUES (test_user_id, test_product_id, true)
    ON CONFLICT (user_id, product_id) 
    DO UPDATE SET watching_price = true;
    
    -- Then manually call the function (simulating a price drop)
    -- Note: This is just for testing - actual triggers will handle this
    PERFORM notify_price_drop();
END $$;
*/


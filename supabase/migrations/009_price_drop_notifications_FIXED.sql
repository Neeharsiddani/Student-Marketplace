-- Migration: Add price drop notification system (FIXED VERSION)
-- Creates function and trigger to notify users when favorited item prices drop

-- First, update notifications table to allow 'price_drop' type
ALTER TABLE notifications 
DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE notifications
ADD CONSTRAINT notifications_type_check 
CHECK (type IN ('message', 'offer', 'offer_response', 'product_sold', 'product_approved', 'product_rejected', 'review', 'price_drop'));

-- Function to check for price drops and create notifications
CREATE OR REPLACE FUNCTION notify_price_drop()
RETURNS TRIGGER AS $$
DECLARE
    favorite_record RECORD;
    old_price DECIMAL(10, 2);
    new_price DECIMAL(10, 2);
    price_drop_percent DECIMAL(5, 2);
BEGIN
    -- Only proceed if price actually decreased
    IF NEW.price >= OLD.price THEN
        RETURN NEW;
    END IF;

    old_price := OLD.price;
    new_price := NEW.price;
    price_drop_percent := ((old_price - new_price) / old_price) * 100;

    -- Find all users watching this product's price (including NULL which means not explicitly set)
    -- But we'll only notify if watching_price is explicitly true
    FOR favorite_record IN
        SELECT user_id, product_id
        FROM favorites
        WHERE product_id = NEW.id
            AND watching_price = true
    LOOP
        -- Skip if user is the seller (don't notify seller about their own price changes)
        IF favorite_record.user_id = NEW.seller_id THEN
            CONTINUE;
        END IF;

        -- Create notification for each user watching the price
        INSERT INTO notifications (
            user_id,
            type,
            title,
            message,
            link
        ) VALUES (
            favorite_record.user_id,
            'price_drop',
            'Price Drop Alert!',
            'The price of "' || COALESCE(NEW.title, 'Product') || '" has dropped from ₹' || 
            TO_CHAR(old_price, 'FM999999999.00') || ' to ₹' || 
            TO_CHAR(new_price, 'FM999999999.00') || 
            ' (' || ROUND(price_drop_percent, 1)::text || '% off)',
            '/products/' || NEW.id::text
        );
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_price_drop_notification ON products;

-- Create trigger to check for price drops when product price is updated
CREATE TRIGGER trigger_price_drop_notification
    AFTER UPDATE OF price ON products
    FOR EACH ROW
    WHEN (OLD.price IS DISTINCT FROM NEW.price AND NEW.price < OLD.price)
    EXECUTE FUNCTION notify_price_drop();

-- Add index for efficient notification queries
CREATE INDEX IF NOT EXISTS idx_notifications_type_unread 
ON notifications(type, read_at) 
WHERE type = 'price_drop' AND read_at IS NULL;

-- Comments
COMMENT ON FUNCTION notify_price_drop() IS 'Notifies users when a product price drops and they are watching it';
COMMENT ON TRIGGER trigger_price_drop_notification ON products IS 'Triggers price drop notifications when product price decreases';



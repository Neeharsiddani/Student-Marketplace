-- Migration: Add performance indexes for common queries
-- Improves query speed significantly, especially as data grows

-- Products table indexes
-- Index for active products sorted by creation date (most common browse query)
CREATE INDEX IF NOT EXISTS idx_products_status_created ON products(status, created_at DESC);

-- Index for seller's listings
CREATE INDEX IF NOT EXISTS idx_products_seller_status ON products(seller_id, status);

-- Index for category browsing
CREATE INDEX IF NOT EXISTS idx_products_category_status ON products(category_id, status) WHERE status = 'active';

-- Index for price-based sorting and filtering
CREATE INDEX IF NOT EXISTS idx_products_price_active ON products(price) WHERE status = 'active';

-- Enable pg_trgm extension for text search (if not already enabled)
-- Note: This may require superuser privileges. If it fails, contact your Supabase admin
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') THEN
    CREATE EXTENSION IF NOT EXISTS pg_trgm;
  END IF;
END $$;

-- Index for search queries (title and description) using trigram
-- These will significantly speed up ILIKE queries
CREATE INDEX IF NOT EXISTS idx_products_title_trgm ON products USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_description_trgm ON products USING gin(description gin_trgm_ops);

-- Reviews table indexes
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews(seller_id);
CREATE INDEX IF NOT EXISTS idx_reviews_buyer_id ON reviews(buyer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- Messages table indexes
CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON messages(sender_id, receiver_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_read ON messages(receiver_id, read_at);
CREATE INDEX IF NOT EXISTS idx_messages_product ON messages(product_id);

-- Offers table indexes
CREATE INDEX IF NOT EXISTS idx_offers_product_status ON offers(product_id, status);
CREATE INDEX IF NOT EXISTS idx_offers_buyer_status ON offers(buyer_id, status);
CREATE INDEX IF NOT EXISTS idx_offers_seller_status ON offers(seller_id, status);
CREATE INDEX IF NOT EXISTS idx_offers_created ON offers(created_at DESC);

-- Favorites table indexes
CREATE INDEX IF NOT EXISTS idx_favorites_user_created ON favorites(user_id, created_at DESC);

-- Notifications table indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, read_at) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON notifications(user_id, created_at DESC);

-- Product views table indexes
CREATE INDEX IF NOT EXISTS idx_product_views_product_recent ON product_views(product_id, viewed_at DESC);

-- Profiles table indexes for admin queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_verified ON profiles(verified_student) WHERE verified_student = true;

-- Composite index for common admin queries
CREATE INDEX IF NOT EXISTS idx_products_status_created_seller ON products(status, created_at DESC, seller_id);

-- Comments:
-- These indexes will significantly improve query performance for:
-- 1. Browsing active products (sorted by date)
-- 2. User's own listings
-- 3. Category filtering
-- 4. Price-based sorting and filtering
-- 5. Text search (using trigram indexing)
-- 6. Review queries
-- 7. Message queries
-- 8. Offer management
-- 9. Favorites display
-- 10. Notification queries


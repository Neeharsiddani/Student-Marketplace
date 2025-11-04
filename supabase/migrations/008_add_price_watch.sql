-- Migration: Add price watching feature to favorites
-- Adds watching_price column to favorites table for price drop alerts

-- Add watching_price column to favorites table
ALTER TABLE favorites
ADD COLUMN IF NOT EXISTS watching_price BOOLEAN DEFAULT false;

-- Add index for efficient queries on price watching
CREATE INDEX IF NOT EXISTS idx_favorites_watching_price 
ON favorites(watching_price) 
WHERE watching_price = true;

-- Add comment to column
COMMENT ON COLUMN favorites.watching_price IS 'Whether user wants to be notified when product price drops';



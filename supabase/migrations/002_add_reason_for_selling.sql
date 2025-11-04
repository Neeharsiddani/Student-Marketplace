-- Add reason_for_selling column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS reason_for_selling TEXT;

-- Add comment for documentation
COMMENT ON COLUMN products.reason_for_selling IS 'Reason why the seller is listing this item';



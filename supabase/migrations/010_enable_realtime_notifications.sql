-- Migration: Enable real-time replication for notifications table
-- This allows Supabase real-time subscriptions to work

-- Enable real-time replication for notifications table
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- Note: If the above doesn't work, you may need to run this in Supabase Dashboard:
-- Go to Database -> Replication -> Enable for 'notifications' table
-- Or use: ALTER TABLE notifications REPLICA IDENTITY FULL;

-- Verify real-time is enabled
SELECT 
    schemaname,
    tablename,
    CASE 
        WHEN EXISTS (
            SELECT 1 
            FROM pg_publication_tables 
            WHERE pubname = 'supabase_realtime' 
            AND tablename = 'notifications'
        ) THEN 'Enabled'
        ELSE 'Disabled'
    END as realtime_status
FROM pg_tables
WHERE tablename = 'notifications';



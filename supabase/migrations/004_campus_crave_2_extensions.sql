-- Campus Crave 2.0: Hostels, Notifications, Group Order Extensions & Realtime

-- ============================================================================
-- HOSTELS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS hostels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  hostel_name TEXT NOT NULL,
  block_code TEXT NOT NULL,
  delivery_point_notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (college_id, hostel_name)
);

ALTER TABLE hostels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active hostels"
  ON hostels FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins manage hostels"
  ON hostels FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Seed RGIPT Hostels (Hostel A, B, C, D, F-Block)
INSERT INTO hostels (college_id, hostel_name, block_code, delivery_point_notes)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Hostel A', 'A-BLOCK', 'Main Porch / Guard Desk'),
  ('11111111-1111-1111-1111-111111111111', 'Hostel B', 'B-BLOCK', 'Common Room Entrance'),
  ('11111111-1111-1111-1111-111111111111', 'Hostel C', 'C-BLOCK', 'Ground Floor Lobby'),
  ('11111111-1111-1111-1111-111111111111', 'Hostel D', 'D-BLOCK', 'Main Gate Drop Point'),
  ('11111111-1111-1111-1111-111111111111', 'F-Block', 'F-BLOCK', 'F-Block Mess Courtyard')
ON CONFLICT (college_id, hostel_name) DO NOTHING;

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read and update own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users mark own notifications read"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- EXTEND GROUP ORDERS & RESTAURANTS FOR CAMPUS CRAVE 2.0
-- ============================================================================
ALTER TABLE group_orders
  ADD COLUMN IF NOT EXISTS group_name TEXT NOT NULL DEFAULT 'Campus Group Order',
  ADD COLUMN IF NOT EXISTS hostel_name TEXT NOT NULL DEFAULT 'Hostel A';

ALTER TABLE restaurants
  ADD COLUMN IF NOT EXISTS rating NUMERIC(2,1) NOT NULL DEFAULT 4.5,
  ADD COLUMN IF NOT EXISTS delivery_time_mins INTEGER NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS is_simulated_demo BOOLEAN NOT NULL DEFAULT false;

-- ============================================================================
-- ENABLE SUPABASE REALTIME FOR GROUP CARTS & ORDER TRACKING
-- ============================================================================
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE group_orders;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE group_members;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE group_cart_items;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE orders;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

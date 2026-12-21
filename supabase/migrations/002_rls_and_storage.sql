-- Campus Crave: Row Level Security (RLS), Helper Functions, and Storage Buckets

-- ============================================================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.owns_restaurant(target_restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurants
    WHERE id = target_restaurant_id AND owner_id = auth.uid()
  );
$$;

-- ============================================================================
-- ENABLE RLS ON ALL EXPOSED TABLES
-- ============================================================================
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_settlements ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- COLLEGES
-- ============================================================================
CREATE POLICY "Anyone can read active colleges"
  ON colleges FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins manage colleges"
  ON colleges FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- PROFILES
-- ============================================================================
CREATE POLICY "Users read own profile or admin reads all"
  ON profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Users update own non-privileged profile fields"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "Admins manage profiles"
  ON profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- STUDENT PROFILES
-- ============================================================================
CREATE POLICY "Students read own student profile or admin reads"
  ON student_profiles FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Students upsert own student profile"
  ON student_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Students update own student profile"
  ON student_profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- RESTAURANTS
-- ============================================================================
CREATE POLICY "Approved restaurants are readable; owners and admins see theirs"
  ON restaurants FOR SELECT
  USING (
    approval_status = 'approved'
    OR owner_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "Partners can register a pending restaurant"
  ON restaurants FOR INSERT
  WITH CHECK (
    owner_id = auth.uid()
    AND approval_status = 'pending'
    AND public.current_user_role() IN ('partner', 'admin')
  );

CREATE POLICY "Owners can update own restaurant details (not approval or commission)"
  ON restaurants FOR UPDATE
  USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      owner_id = auth.uid()
      AND approval_status = (SELECT approval_status FROM public.restaurants WHERE id = restaurants.id)
      AND commission_rate = (SELECT commission_rate FROM public.restaurants WHERE id = restaurants.id)
    )
  );

-- ============================================================================
-- RESTAURANT HOURS
-- ============================================================================
CREATE POLICY "Read hours of visible restaurants"
  ON restaurant_hours FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = restaurant_hours.restaurant_id
      AND (r.approval_status = 'approved' OR r.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners manage own restaurant hours"
  ON restaurant_hours FOR ALL
  USING (public.owns_restaurant(restaurant_id) OR public.is_admin())
  WITH CHECK (public.owns_restaurant(restaurant_id) OR public.is_admin());

-- ============================================================================
-- MENU CATEGORIES & MENU ITEMS & OFFERS
-- ============================================================================
CREATE POLICY "Read categories of visible restaurants"
  ON menu_categories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.restaurants r
      WHERE r.id = menu_categories.restaurant_id
      AND (r.approval_status = 'approved' OR r.owner_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "Owners manage own menu categories"
  ON menu_categories FOR ALL
  USING (public.owns_restaurant(restaurant_id) OR public.is_admin())
  WITH CHECK (public.owns_restaurant(restaurant_id) OR public.is_admin());

CREATE POLICY "Read available menu items of approved restaurants or own items"
  ON menu_items FOR SELECT
  USING (
    public.owns_restaurant(restaurant_id)
    OR public.is_admin()
    OR (
      is_available = true
      AND EXISTS (
        SELECT 1 FROM public.restaurants r
        WHERE r.id = menu_items.restaurant_id AND r.approval_status = 'approved'
      )
    )
  );

CREATE POLICY "Owners manage own menu items"
  ON menu_items FOR ALL
  USING (public.owns_restaurant(restaurant_id) OR public.is_admin())
  WITH CHECK (public.owns_restaurant(restaurant_id) OR public.is_admin());

CREATE POLICY "Read active offers of approved restaurants or own offers"
  ON offers FOR SELECT
  USING (
    public.owns_restaurant(restaurant_id)
    OR public.is_admin()
    OR (
      is_active = true
      AND EXISTS (
        SELECT 1 FROM public.restaurants r
        WHERE r.id = offers.restaurant_id AND r.approval_status = 'approved'
      )
    )
  );

CREATE POLICY "Owners manage own offers"
  ON offers FOR ALL
  USING (public.owns_restaurant(restaurant_id) OR public.is_admin())
  WITH CHECK (public.owns_restaurant(restaurant_id) OR public.is_admin());

-- ============================================================================
-- GROUP ORDERS, MEMBERS & CART ITEMS
-- ============================================================================
CREATE POLICY "Authenticated users can view open groups or their own groups"
  ON group_orders FOR SELECT
  USING (
    group_status = 'open'
    OR host_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.group_members gm
      WHERE gm.group_order_id = group_orders.id AND gm.student_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated students can create group orders"
  ON group_orders FOR INSERT
  WITH CHECK (host_id = auth.uid());

CREATE POLICY "Host or admin can update group order"
  ON group_orders FOR UPDATE
  USING (host_id = auth.uid() OR public.is_admin())
  WITH CHECK (host_id = auth.uid() OR public.is_admin());

CREATE POLICY "Group members readable by group participants and admin"
  ON group_members FOR SELECT
  USING (
    student_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.group_orders go
      WHERE go.id = group_members.group_order_id
      AND (go.host_id = auth.uid() OR go.group_status = 'open')
    )
  );

CREATE POLICY "Students can join a group"
  ON group_members FOR INSERT
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Host or member can update/remove group membership"
  ON group_members FOR DELETE
  USING (
    student_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.group_orders go
      WHERE go.id = group_members.group_order_id AND go.host_id = auth.uid()
    )
  );

CREATE POLICY "Group cart items readable by group participants"
  ON group_cart_items FOR SELECT
  USING (
    student_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.group_members gm
      WHERE gm.group_order_id = group_cart_items.group_order_id AND gm.student_id = auth.uid()
    )
  );

CREATE POLICY "Members manage their own group cart items"
  ON group_cart_items FOR INSERT
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Members or host can delete group cart items"
  ON group_cart_items FOR DELETE
  USING (
    student_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.group_orders go
      WHERE go.id = group_cart_items.group_order_id AND go.host_id = auth.uid()
    )
  );

-- ============================================================================
-- ORDERS, ORDER ITEMS & ORDER STATUS HISTORY
-- ============================================================================
-- Note: Inserts/updates to orders are performed via the Express backend (service_role)
-- to guarantee server-side price, discount, and payment validation.
CREATE POLICY "Students read own orders, partners read own restaurant orders, admins read all"
  ON orders FOR SELECT
  USING (
    student_id = auth.uid()
    OR public.owns_restaurant(restaurant_id)
    OR public.is_admin()
  );

CREATE POLICY "Order items follow order visibility"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
      AND (o.student_id = auth.uid() OR public.owns_restaurant(o.restaurant_id) OR public.is_admin())
    )
  );

CREATE POLICY "Order status history follows order visibility"
  ON order_status_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_status_history.order_id
      AND (o.student_id = auth.uid() OR public.owns_restaurant(o.restaurant_id) OR public.is_admin())
    )
  );

-- ============================================================================
-- PAYMENTS & COMMISSIONS
-- ============================================================================
CREATE POLICY "Payers read own payments, partners read own restaurant payments, admins read all"
  ON payments FOR SELECT
  USING (
    payer_id = auth.uid()
    OR public.owns_restaurant(restaurant_id)
    OR public.is_admin()
  );

CREATE POLICY "Partners read own commission ledger, admins read all"
  ON commission_ledger FOR SELECT
  USING (
    public.owns_restaurant(restaurant_id)
    OR public.is_admin()
  );

CREATE POLICY "Partners read own commission settlements, admins read all"
  ON commission_settlements FOR SELECT
  USING (
    public.owns_restaurant(restaurant_id)
    OR public.is_admin()
  );

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('food-images', 'food-images', true),
  ('restaurant-assets', 'restaurant-assets', true),
  ('upi-qr-codes', 'upi-qr-codes', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for food and restaurant images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('food-images', 'restaurant-assets', 'upi-qr-codes'));

CREATE POLICY "Authenticated partners can upload to food and restaurant buckets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id IN ('food-images', 'restaurant-assets', 'upi-qr-codes')
    AND auth.role() = 'authenticated'
  );

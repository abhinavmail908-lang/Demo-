-- =============================================================================
-- Demo Resto — Supabase PostgreSQL Schema, RLS Policies & Realtime Setup
-- Safe & Idempotent: Does NOT drop or delete existing tables or data.
-- Execute in Supabase Dashboard → SQL Editor → New Query → Run.
-- =============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Profiles table (linked to auth.users for server-enforced RBAC)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('owner', 'admin', 'manager', 'viewer')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  restaurant_id TEXT NOT NULL DEFAULT 'demo-resto',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Restaurants table
CREATE TABLE IF NOT EXISTS public.restaurants (
  id TEXT PRIMARY KEY DEFAULT 'demo-resto',
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (char_length(name) <= 100),
  slug TEXT UNIQUE NOT NULL CHECK (char_length(slug) <= 100),
  tagline TEXT NOT NULL DEFAULT '' CHECK (char_length(tagline) <= 160),
  hero_heading TEXT NOT NULL DEFAULT '' CHECK (char_length(hero_heading) <= 160),
  short_description TEXT NOT NULL DEFAULT '' CHECK (char_length(short_description) <= 300),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 1500),
  address TEXT NOT NULL DEFAULT '' CHECK (char_length(address) <= 300),
  phone TEXT NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  whatsapp TEXT NOT NULL DEFAULT '' CHECK (char_length(whatsapp) <= 40),
  email TEXT NOT NULL DEFAULT '' CHECK (char_length(email) <= 200),
  website_domain TEXT NOT NULL DEFAULT '' CHECK (char_length(website_domain) <= 200),
  google_maps_url TEXT NOT NULL DEFAULT '' CHECK (char_length(google_maps_url) <= 500),
  logo_url TEXT NOT NULL DEFAULT '' CHECK (char_length(logo_url) <= 1000),
  cover_image_url TEXT NOT NULL DEFAULT '' CHECK (char_length(cover_image_url) <= 1000),
  social_links JSONB NOT NULL DEFAULT '{"instagram":"","facebook":"","x":""}'::jsonb,
  theme_settings JSONB NOT NULL DEFAULT '{
    "primaryColor": "#1B4332",
    "accentColor": "#E8B85B",
    "defaultUiStyle": "cushion",
    "sections": {
      "highlights": true,
      "about": true,
      "menu": true,
      "promotions": true,
      "gallery": true,
      "testimonials": true,
      "location": true,
      "contact": true,
      "newsletter": true
    }
  }'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Opening Hours table (normalized 7-day schedule per restaurant)
CREATE TABLE IF NOT EXISTS public.opening_hours (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  day_of_week TEXT NOT NULL CHECK (
    day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
  ),
  open_time TEXT NOT NULL DEFAULT '11:00',
  close_time TEXT NOT NULL DEFAULT '22:00',
  is_closed BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (restaurant_id, day_of_week)
);

-- 5. Categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) <= 80),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 300),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Menu Items table
CREATE TABLE IF NOT EXISTS public.menu_items (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (char_length(name) <= 120),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 600),
  price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0 AND price <= 100000),
  image_url TEXT NOT NULL DEFAULT '' CHECK (char_length(image_url) <= 1000),
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Gallery table
CREATE TABLE IF NOT EXISTS public.gallery (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL CHECK (char_length(image_url) <= 1000),
  storage_path TEXT NOT NULL DEFAULT '' CHECK (char_length(storage_path) <= 500),
  title TEXT NOT NULL DEFAULT 'Restaurant Photo' CHECK (char_length(title) <= 100),
  category TEXT NOT NULL DEFAULT 'Ambience' CHECK (category IN ('Ambience', 'Culinary', 'Desserts', 'Dining')),
  caption TEXT NOT NULL DEFAULT '' CHECK (char_length(caption) <= 300),
  is_cover BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Promotions table
CREATE TABLE IF NOT EXISTS public.promotions (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) <= 120),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  discount_text TEXT NOT NULL DEFAULT '' CHECK (char_length(discount_text) <= 80),
  banner_url TEXT NOT NULL DEFAULT '' CHECK (char_length(banner_url) <= 1000),
  start_date TEXT NOT NULL DEFAULT '' CHECK (char_length(start_date) <= 32),
  end_date TEXT NOT NULL DEFAULT '' CHECK (char_length(end_date) <= 32),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Guest Reviews table (synced with public Testimonials section)
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  author TEXT NOT NULL CHECK (char_length(author) <= 80),
  visit_context TEXT NOT NULL DEFAULT '' CHECK (char_length(visit_context) <= 120),
  quote TEXT NOT NULL CHECK (char_length(quote) <= 500),
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Activity Logs table (admin audit trail)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (char_length(action) <= 80),
  description TEXT NOT NULL CHECK (char_length(description) <= 400),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_opening_hours_restaurant ON public.opening_hours(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_categories_restaurant_order ON public.categories(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_order ON public.menu_items(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_gallery_restaurant_order ON public.gallery(restaurant_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_promotions_restaurant_active ON public.promotions(restaurant_id, is_active);
CREATE INDEX IF NOT EXISTS idx_reviews_restaurant_published ON public.reviews(restaurant_id, is_published);
CREATE INDEX IF NOT EXISTS idx_activity_logs_restaurant_created ON public.activity_logs(restaurant_id, created_at DESC);

-- =============================================================================
-- Updated-at trigger helper
-- =============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_restaurants_updated_at ON public.restaurants;
CREATE TRIGGER trg_restaurants_updated_at BEFORE UPDATE ON public.restaurants
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_opening_hours_updated_at ON public.opening_hours;
CREATE TRIGGER trg_opening_hours_updated_at BEFORE UPDATE ON public.opening_hours
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER trg_menu_items_updated_at BEFORE UPDATE ON public.menu_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_promotions_updated_at ON public.promotions;
CREATE TRIGGER trg_promotions_updated_at BEFORE UPDATE ON public.promotions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- Auto-create profile row when a user signs up in Supabase Auth
-- Assigns 'viewer' by default (zero privilege escalation).
-- Update the owner email below or promote manually via SQL Editor.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assigned_role TEXT := 'viewer';
BEGIN
  IF lower(COALESCE(NEW.email, '')) IN ('abhinavmail908@gmail.com', 'abhinav2bhai@gmail.com') THEN
    assigned_role := 'owner';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, is_active, restaurant_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''),
    assigned_role,
    true,
    'demo-resto'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Safely backfill profiles for any auth.users created before this migration ran
INSERT INTO public.profiles (id, email, full_name, role, is_active, restaurant_id)
SELECT
  u.id,
  COALESCE(u.email, ''),
  COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
  CASE
    WHEN lower(COALESCE(u.email, '')) IN ('abhinavmail908@gmail.com', 'abhinav2bhai@gmail.com') THEN 'owner'
    ELSE 'viewer'
  END,
  true,
  'demo-resto'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Server-Side Authorization Helper Functions (RLS)
-- SECURITY DEFINER prevents RLS recursion and guarantees server-enforced RBAC.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.is_restaurant_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND role IN ('owner', 'admin', 'manager')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_restaurant_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true
      AND role = 'owner'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_restaurant_published(rest_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.restaurants
    WHERE id = rest_id
      AND is_published = true
  );
$$;

-- =============================================================================
-- Enable Row Level Security (RLS) on ALL tables
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opening_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Profiles Policies (strict anti-escalation: only owners can assign roles)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_restaurant_admin());

DROP POLICY IF EXISTS "Owners can manage profiles" ON public.profiles;
CREATE POLICY "Owners can manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_restaurant_owner())
  WITH CHECK (public.is_restaurant_owner());

-- -----------------------------------------------------------------------------
-- Restaurants Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published restaurants" ON public.restaurants;
CREATE POLICY "Public can view published restaurants"
  ON public.restaurants FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_restaurant_admin());

DROP POLICY IF EXISTS "Admins can insert restaurants" ON public.restaurants;
CREATE POLICY "Admins can insert restaurants"
  ON public.restaurants FOR INSERT
  TO authenticated
  WITH CHECK (public.is_restaurant_admin());

DROP POLICY IF EXISTS "Admins can update restaurants" ON public.restaurants;
CREATE POLICY "Admins can update restaurants"
  ON public.restaurants FOR UPDATE
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

DROP POLICY IF EXISTS "Owners can delete restaurants" ON public.restaurants;
CREATE POLICY "Owners can delete restaurants"
  ON public.restaurants FOR DELETE
  TO authenticated
  USING (public.is_restaurant_owner());

-- -----------------------------------------------------------------------------
-- Opening Hours Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published opening hours" ON public.opening_hours;
CREATE POLICY "Public can view published opening hours"
  ON public.opening_hours FOR SELECT
  TO anon, authenticated
  USING (public.is_restaurant_published(restaurant_id) OR public.is_restaurant_admin());

DROP POLICY IF EXISTS "Admins can manage opening hours" ON public.opening_hours;
CREATE POLICY "Admins can manage opening hours"
  ON public.opening_hours FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Categories Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published active categories" ON public.categories;
CREATE POLICY "Public can view published active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (
    (is_active = true AND public.is_restaurant_published(restaurant_id))
    OR public.is_restaurant_admin()
  );

DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Menu Items Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published available menu items" ON public.menu_items;
CREATE POLICY "Public can view published available menu items"
  ON public.menu_items FOR SELECT
  TO anon, authenticated
  USING (
    (is_available = true AND public.is_restaurant_published(restaurant_id))
    OR public.is_restaurant_admin()
  );

DROP POLICY IF EXISTS "Admins can manage menu items" ON public.menu_items;
CREATE POLICY "Admins can manage menu items"
  ON public.menu_items FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Gallery Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published gallery" ON public.gallery;
CREATE POLICY "Public can view published gallery"
  ON public.gallery FOR SELECT
  TO anon, authenticated
  USING (public.is_restaurant_published(restaurant_id) OR public.is_restaurant_admin());

DROP POLICY IF EXISTS "Admins can manage gallery" ON public.gallery;
CREATE POLICY "Admins can manage gallery"
  ON public.gallery FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Promotions Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published active promotions" ON public.promotions;
CREATE POLICY "Public can view published active promotions"
  ON public.promotions FOR SELECT
  TO anon, authenticated
  USING (
    (is_active = true AND public.is_restaurant_published(restaurant_id))
    OR public.is_restaurant_admin()
  );

DROP POLICY IF EXISTS "Admins can manage promotions" ON public.promotions;
CREATE POLICY "Admins can manage promotions"
  ON public.promotions FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Reviews Policies
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published reviews" ON public.reviews;
CREATE POLICY "Public can view published reviews"
  ON public.reviews FOR SELECT
  TO anon, authenticated
  USING (
    (is_published = true AND public.is_restaurant_published(restaurant_id))
    OR public.is_restaurant_admin()
  );

DROP POLICY IF EXISTS "Admins can manage reviews" ON public.reviews;
CREATE POLICY "Admins can manage reviews"
  ON public.reviews FOR ALL
  TO authenticated
  USING (public.is_restaurant_admin())
  WITH CHECK (public.is_restaurant_admin());

-- -----------------------------------------------------------------------------
-- Activity Logs Policies (strictly admin-only, append-only audit trail)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can view activity logs" ON public.activity_logs;
CREATE POLICY "Admins can view activity logs"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_restaurant_admin());

DROP POLICY IF EXISTS "Admins can insert activity logs" ON public.activity_logs;
CREATE POLICY "Admins can insert activity logs"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_restaurant_admin() AND user_id = auth.uid());

-- =============================================================================
-- Enable Supabase Realtime on live storefront & admin tables
-- =============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'restaurants',
    'opening_hours',
    'categories',
    'menu_items',
    'gallery',
    'promotions',
    'reviews',
    'activity_logs'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END;
$$;

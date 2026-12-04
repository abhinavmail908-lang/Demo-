-- =============================================================================
-- Demo Resto — Supabase Storage Bucket & Row Level Security Policies
-- Safe & Idempotent: Creates 'restaurant-media' bucket if missing.
-- Execute in Supabase Dashboard → SQL Editor AFTER 001_initial_schema.sql.
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'restaurant-media',
  'restaurant-media',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public visitors can read restaurant media images
DROP POLICY IF EXISTS "Public can view restaurant media" ON storage.objects;
CREATE POLICY "Public can view restaurant media"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'restaurant-media');

-- Only verified restaurant admins can upload media
DROP POLICY IF EXISTS "Admins can upload restaurant media" ON storage.objects;
CREATE POLICY "Admins can upload restaurant media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'restaurant-media'
    AND public.is_restaurant_admin()
  );

-- Only verified restaurant admins can update media
DROP POLICY IF EXISTS "Admins can update restaurant media" ON storage.objects;
CREATE POLICY "Admins can update restaurant media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'restaurant-media'
    AND public.is_restaurant_admin()
  )
  WITH CHECK (
    bucket_id = 'restaurant-media'
    AND public.is_restaurant_admin()
  );

-- Only verified restaurant admins can delete media
DROP POLICY IF EXISTS "Admins can delete restaurant media" ON storage.objects;
CREATE POLICY "Admins can delete restaurant media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'restaurant-media'
    AND public.is_restaurant_admin()
  );

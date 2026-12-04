# Demo Resto — Supabase Migration, GitHub & Netlify Deployment Guide

This project uses **Supabase** (Auth, PostgreSQL with Row Level Security, Storage, and Realtime) and is ready for **GitHub** and **Netlify**.

## 1. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local` to GitHub):

```env
VITE_SUPABASE_URL=https://hgglzaangddxptfkebyn.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-anon-key
```

> **Security Note:** Only use the public **Publishable (`sb_publishable_...`)** or **anon** key in `VITE_SUPABASE_ANON_KEY`. Never place `sb_secret_...` or `service_role` keys in frontend code or `VITE_*` variables.

## 2. Run SQL Migrations in Supabase SQL Editor

1. Open your Supabase project (`https://hgglzaangddxptfkebyn.supabase.co`).
2. Go to **SQL Editor → New Query**.
3. Paste and run **`supabase/migrations/001_initial_schema.sql`**.
   - Creates `profiles`, `restaurants`, `opening_hours`, `categories`, `menu_items`, `gallery`, `promotions`, `reviews`, and `activity_logs` (non-destructively).
   - Enables Row Level Security (RLS) on every table.
   - Creates server-enforced `is_restaurant_admin()` and `is_restaurant_owner()` helper functions.
   - Enables Supabase Realtime on live tables.
4. Paste and run **`supabase/migrations/002_storage_policies.sql`**.
   - Creates the `restaurant-media` public bucket with 5 MB image limits and admin-only upload/delete RLS policies.

## 3. Configure Supabase Authentication & Admin Roles

1. In Supabase Dashboard → **Authentication → Providers**, enable **Email** (and optionally **Google**).
2. Under **Authentication → URL Configuration**:
   - Set **Site URL** to your Netlify domain (e.g. `https://your-site.netlify.app`).
   - Add **Redirect URLs**:
     - `http://localhost:3000/admin57`
     - `https://your-site.netlify.app/admin57`
     - `https://your-site.netlify.app/*`
3. Create your owner account in **Authentication → Users → Add user** (or sign in via Google).
4. Verify or promote an admin user in SQL Editor:

```sql
UPDATE public.profiles
SET role = 'owner', is_active = true
WHERE email = 'your-owner-email@example.com';
```

## 4. Deploy on Netlify (Connected to GitHub)

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Environment variables (Site Configuration → Environment variables):**
  - `VITE_SUPABASE_URL` = `https://hgglzaangddxptfkebyn.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` = `<your Supabase anon key>`
  - *(Optional)* `VITE_GOOGLE_MAPS_API_KEY` = `<your Maps embed key>`
- SPA routing (`/* -> /index.html 200`) is already configured in both `netlify.toml` and `public/_redirects` so navigating to `/admin57` never produces a 404.

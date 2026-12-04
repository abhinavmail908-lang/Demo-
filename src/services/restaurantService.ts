import type { RealtimeChannel, User } from '@supabase/supabase-js';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import {
  DEFAULT_RESTAURANT_ID,
  requireSupabase,
  supabase,
} from '../lib/supabase';
import {
  DAY_KEYS,
  FIELD_LIMITS,
  sanitizeExternalUrl,
  type ActivityLogDoc,
  type AdminProfileDoc,
  type CategoryDoc,
  type DayKey,
  type GalleryCategory,
  type GalleryImageDoc,
  type MenuItemDoc,
  type ProfileRole,
  type PromotionDoc,
  type RestaurantDoc,
  type ReviewDoc,
  type ThemeSettingsData,
  type WeeklyOpeningHours,
} from '../types/database';

const clip = (val: string | undefined, max: number): string =>
  (val ?? '').trim().slice(0, max);

const safeId = (prefix: string): string => {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
};

export function createDefaultOpeningHours(): WeeklyOpeningHours {
  const result = {} as WeeklyOpeningHours;
  for (const day of DAY_KEYS) {
    result[day] = { open: '11:00', close: '22:00', closed: false };
  }
  return result;
}

export function createDefaultThemeSettings(): ThemeSettingsData {
  return {
    primaryColor: '#1B4332',
    accentColor: '#E8B85B',
    defaultUiStyle: 'cushion',
    sections: {
      highlights: true,
      about: true,
      menu: true,
      promotions: true,
      gallery: true,
      testimonials: true,
      location: true,
      contact: true,
      newsletter: true,
    },
  };
}

export function formatOpeningHoursSummary(hours: WeeklyOpeningHours): string {
  const fmtTime = (t: string) => {
    const [hStr, mStr] = t.split(':');
    const h = Number(hStr);
    const m = Number(mStr || 0);
    if (Number.isNaN(h)) return t;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
  };

  const first = hours.monday;
  const allSame = DAY_KEYS.every(
    (d) =>
      hours[d].closed === first.closed &&
      hours[d].open === first.open &&
      hours[d].close === first.close
  );

  if (allSame) {
    return first.closed
      ? 'Temporarily Closed'
      : `Monday to Sunday: ${fmtTime(first.open)} – ${fmtTime(first.close)}`;
  }

  const openDays = DAY_KEYS.filter((d) => !hours[d].closed);
  if (openDays.length === 0) return 'Temporarily Closed';
  const todayIndex = (new Date().getDay() + 6) % 7;
  const todayKey = DAY_KEYS[todayIndex];
  const today = hours[todayKey];
  if (today.closed) {
    return `Closed Today · Open ${openDays.length} days/week`;
  }
  return `Today: ${fmtTime(today.open)} – ${fmtTime(today.close)}`;
}

// =============================================================================
// Row Mappers (PostgreSQL snake_case -> TypeScript camelCase)
// =============================================================================

interface RestaurantRow {
  id: string;
  owner_id: string | null;
  name: string;
  slug: string;
  tagline: string;
  hero_heading: string;
  short_description: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website_domain: string;
  google_maps_url: string;
  logo_url: string;
  cover_image_url: string;
  social_links: RestaurantDoc['socialLinks'] | null;
  theme_settings: Partial<ThemeSettingsData> | null;
  is_published: boolean;
  created_at: string | null;
  updated_at: string | null;
}

interface OpeningHoursRow {
  id: string;
  restaurant_id: string;
  day_of_week: DayKey;
  open_time: string;
  close_time: string;
  is_closed: boolean;
}

interface CategoryRow {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

interface MenuItemRow {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number | string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string | null;
  updated_at: string | null;
}

interface GalleryRow {
  id: string;
  restaurant_id: string;
  image_url: string;
  storage_path: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  is_cover: boolean;
  sort_order: number;
  created_at: string | null;
}

interface PromotionRow {
  id: string;
  restaurant_id: string;
  title: string;
  description: string;
  discount_text: string;
  banner_url: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

interface ReviewRow {
  id: string;
  restaurant_id: string;
  author: string;
  visit_context: string;
  quote: string;
  rating: number;
  is_published: boolean;
  created_at: string | null;
}

interface ActivityLogRow {
  id: string;
  restaurant_id: string;
  user_id: string | null;
  action: string;
  description: string;
  created_at: string | null;
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  role: ProfileRole;
  is_active: boolean;
  restaurant_id: string;
  created_at: string | null;
}

function mapOpeningHoursRows(rows: OpeningHoursRow[]): WeeklyOpeningHours {
  const hours = createDefaultOpeningHours();
  for (const row of rows) {
    if (DAY_KEYS.includes(row.day_of_week)) {
      hours[row.day_of_week] = {
        open: row.open_time || '11:00',
        close: row.close_time || '22:00',
        closed: Boolean(row.is_closed),
      };
    }
  }
  return hours;
}

function mapRestaurantRow(
  row: RestaurantRow,
  openingHoursRows: OpeningHoursRow[]
): RestaurantDoc {
  const defaults = createDefaultThemeSettings();
  return {
    id: row.id,
    ownerId: row.owner_id || '',
    name: row.name,
    slug: row.slug,
    tagline: row.tagline || '',
    heroHeading: row.hero_heading || '',
    shortDescription: row.short_description || '',
    description: row.description || '',
    address: row.address || '',
    phone: row.phone || '',
    whatsapp: row.whatsapp || '',
    email: row.email || '',
    websiteDomain: row.website_domain || '',
    googleMapsUrl: row.google_maps_url || '',
    logoUrl: row.logo_url || '',
    coverImageUrl: row.cover_image_url || '',
    openingHours: mapOpeningHoursRows(openingHoursRows),
    socialLinks: {
      instagram: row.social_links?.instagram || '',
      facebook: row.social_links?.facebook || '',
      x: row.social_links?.x || '',
    },
    themeSettings: {
      primaryColor: row.theme_settings?.primaryColor || defaults.primaryColor,
      accentColor: row.theme_settings?.accentColor || defaults.accentColor,
      defaultUiStyle:
        row.theme_settings?.defaultUiStyle || defaults.defaultUiStyle,
      sections: {
        ...defaults.sections,
        ...(row.theme_settings?.sections || {}),
      },
    },
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCategoryRow(row: CategoryRow): CategoryDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    name: row.name,
    description: row.description || '',
    sortOrder: row.sort_order ?? 0,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMenuItemRow(row: MenuItemRow): MenuItemDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    categoryId: row.category_id || '',
    name: row.name,
    description: row.description || '',
    price: Number(row.price) || 0,
    imageUrl: row.image_url || '',
    isAvailable: Boolean(row.is_available),
    isFeatured: Boolean(row.is_featured),
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapGalleryRow(row: GalleryRow): GalleryImageDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    imageUrl: row.image_url,
    storagePath: row.storage_path || '',
    title: row.title || 'Restaurant Photo',
    category: row.category || 'Ambience',
    caption: row.caption || '',
    isCover: Boolean(row.is_cover),
    sortOrder: row.sort_order ?? 0,
    createdAt: row.created_at,
  };
}

function mapPromotionRow(row: PromotionRow): PromotionDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    title: row.title,
    description: row.description || '',
    discountText: row.discount_text || '',
    bannerUrl: row.banner_url || '',
    startDate: row.start_date || '',
    endDate: row.end_date || '',
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapReviewRow(row: ReviewRow): ReviewDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    author: row.author,
    visitContext: row.visit_context || '',
    quote: row.quote,
    rating: Number(row.rating) || 5,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at,
  };
}

function mapActivityLogRow(row: ActivityLogRow): ActivityLogDoc {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    userId: row.user_id || '',
    action: row.action,
    description: row.description,
    createdAt: row.created_at,
  };
}

function mapProfileRow(row: ProfileRow): AdminProfileDoc {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name || '',
    role: row.role,
    isActive: Boolean(row.is_active),
    restaurantId: row.restaurant_id || DEFAULT_RESTAURANT_ID,
    createdAt: row.created_at,
  };
}

// =============================================================================
// Server-Backed Authorization (Reads public.profiles protected by PostgreSQL RLS)
// =============================================================================

export async function checkOwnerAuthorization(
  user: User
): Promise<{ authorized: boolean; role: ProfileRole | null }> {
  if (!supabase) return { authorized: false, role: null };

  const { data, error } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (error || !data) {
    return { authorized: false, role: null };
  }

  const allowedRoles: ProfileRole[] = ['owner', 'admin', 'manager'];
  const isAuthorized = Boolean(
    data.is_active && allowedRoles.includes(data.role as ProfileRole)
  );
  return {
    authorized: isAuthorized,
    role: (data.role as ProfileRole) || null,
  };
}

// =============================================================================
// Non-Destructive Workspace Seeding (First-Run Only)
// =============================================================================

export async function fetchRestaurantWithHours(
  restaurantId = DEFAULT_RESTAURANT_ID
): Promise<RestaurantDoc | null> {
  if (!supabase) return null;

  const { data: restRow, error: restErr } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', restaurantId)
    .maybeSingle();

  if (restErr || !restRow) return null;

  const { data: hoursRows } = await supabase
    .from('opening_hours')
    .select('*')
    .eq('restaurant_id', restaurantId);

  return mapRestaurantRow(
    restRow as RestaurantRow,
    (hoursRows || []) as OpeningHoursRow[]
  );
}

/**
 * Ensures the default restaurant workspace exists in Supabase PostgreSQL.
 * Never overwrites or deletes existing rows (strictly non-destructive).
 */
export async function ensureRestaurantWorkspace(
  user: User,
  restaurantId = DEFAULT_RESTAURANT_ID
): Promise<RestaurantDoc> {
  const client = requireSupabase();
  const existing = await fetchRestaurantWithHours(restaurantId);
  if (existing) {
    return existing;
  }

  const defaultTheme = createDefaultThemeSettings();

  const { error: restInsertErr } = await client.from('restaurants').upsert(
    {
      id: restaurantId,
      owner_id: user.id,
      name: clip(RESTAURANT_CONFIG.brand.name, FIELD_LIMITS.name),
      slug: restaurantId,
      tagline: clip(RESTAURANT_CONFIG.brand.tagline, FIELD_LIMITS.tagline),
      hero_heading: clip(
        `${RESTAURANT_CONFIG.hero.headlineLine1} ${RESTAURANT_CONFIG.hero.headlineLine2}`,
        FIELD_LIMITS.heroHeading
      ),
      short_description: clip(
        RESTAURANT_CONFIG.brand.shortDescription,
        FIELD_LIMITS.shortDescription
      ),
      description: clip(
        RESTAURANT_CONFIG.brand.description,
        FIELD_LIMITS.description
      ),
      address: clip(RESTAURANT_CONFIG.contact.fullAddress, FIELD_LIMITS.address),
      phone: clip(RESTAURANT_CONFIG.contact.phone, FIELD_LIMITS.phone),
      whatsapp: clip(RESTAURANT_CONFIG.contact.phone, FIELD_LIMITS.whatsapp),
      email: clip(RESTAURANT_CONFIG.contact.email, FIELD_LIMITS.email),
      website_domain: '',
      google_maps_url: '',
      logo_url: '',
      cover_image_url: '',
      social_links: { instagram: '', facebook: '', x: '' },
      theme_settings: defaultTheme,
      is_published: true,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  if (restInsertErr) {
    throw new Error(
      `Could not initialize restaurant record: ${restInsertErr.message}`
    );
  }

  // Seed opening_hours
  const hoursPayload = DAY_KEYS.map((day) => ({
    id: `${restaurantId}-${day}`,
    restaurant_id: restaurantId,
    day_of_week: day,
    open_time: '11:00',
    close_time: '22:00',
    is_closed: false,
  }));
  await client
    .from('opening_hours')
    .upsert(hoursPayload, { onConflict: 'id', ignoreDuplicates: true });

  // Seed categories
  const categoryNameToId = new Map<string, string>();
  const categories = RESTAURANT_CONFIG.menuCategories.filter((c) => c !== 'All');
  const categoryRows = categories.map((catName, idx) => {
    const catId = `cat-${catName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    categoryNameToId.set(catName, catId);
    return {
      id: catId,
      restaurant_id: restaurantId,
      name: clip(catName, FIELD_LIMITS.categoryName),
      description: clip(
        `Freshly curated ${catName.toLowerCase()} selections.`,
        FIELD_LIMITS.categoryDescription
      ),
      sort_order: idx,
      is_active: true,
    };
  });
  await client
    .from('categories')
    .upsert(categoryRows, { onConflict: 'id', ignoreDuplicates: true });

  // Seed menu_items
  const menuRows = RESTAURANT_CONFIG.menuItems.map((item, idx) => ({
    id: item.id,
    restaurant_id: restaurantId,
    category_id:
      categoryNameToId.get(item.category) || `cat-${item.category.toLowerCase()}`,
    name: clip(item.name, FIELD_LIMITS.itemName),
    description: clip(item.shortDescription, FIELD_LIMITS.itemDescription),
    price: item.price,
    image_url:
      typeof item.image === 'string' && item.image.length <= 1000
        ? item.image
        : '',
    is_available: true,
    is_featured: Boolean(item.featured),
    sort_order: idx,
  }));
  await client
    .from('menu_items')
    .upsert(menuRows, { onConflict: 'id', ignoreDuplicates: true });

  // Seed gallery
  const galleryRows = RESTAURANT_CONFIG.galleryItems.map((g, idx) => ({
    id: g.id,
    restaurant_id: restaurantId,
    image_url: clip(g.image, FIELD_LIMITS.url),
    storage_path: '',
    title: clip(g.title, FIELD_LIMITS.galleryTitle),
    category: g.category,
    caption: clip(g.caption, FIELD_LIMITS.galleryCaption),
    is_cover: idx === 0,
    sort_order: idx,
  }));
  await client
    .from('gallery')
    .upsert(galleryRows, { onConflict: 'id', ignoreDuplicates: true });

  // Seed sample active promotion
  await client.from('promotions').upsert(
    {
      id: 'promo-weekend-feast',
      restaurant_id: restaurantId,
      title: 'Weekend Family Dining Special',
      description:
        'Complimentary warm Chocolate Brownie with every family table order above ₹999 (Demo offer).',
      discount_text: 'Complimentary Dessert',
      banner_url: '',
      start_date: '2026-12-01',
      end_date: '2027-01-31',
      is_active: true,
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  // Seed guest reviews
  const reviewRows = RESTAURANT_CONFIG.testimonials.map((t) => ({
    id: t.id,
    restaurant_id: restaurantId,
    author: clip(t.author, FIELD_LIMITS.reviewAuthor),
    visit_context: clip(t.visitContext, FIELD_LIMITS.reviewContext),
    quote: clip(t.quote, FIELD_LIMITS.reviewQuote),
    rating: t.rating,
    is_published: true,
  }));
  await client
    .from('reviews')
    .upsert(reviewRows, { onConflict: 'id', ignoreDuplicates: true });

  await logActivity({
    restaurantId,
    userId: user.id,
    action: 'WORKSPACE_INITIALIZED',
    description: `Initialized ${RESTAURANT_CONFIG.brand.name} Supabase workspace with default menu, categories, gallery, and opening hours.`,
  });

  const seeded = await fetchRestaurantWithHours(restaurantId);
  if (!seeded) {
    throw new Error('Workspace created but could not be read back. Verify RLS policies.');
  }
  return seeded;
}

function notifyLocalWorkspaceChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('demoresto:workspace-refresh'));
  }
}

export async function logActivity(params: {
  restaurantId: string;
  userId: string;
  action: string;
  description: string;
}): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('activity_logs').insert({
    id: safeId('log'),
    restaurant_id: params.restaurantId,
    user_id: params.userId,
    action: clip(params.action, FIELD_LIMITS.logAction),
    description: clip(params.description, FIELD_LIMITS.logDescription),
  });
  if (error) {
    console.warn('Activity log insert warning:', error.message);
  }
  notifyLocalWorkspaceChange();
}

// =============================================================================
// Snapshot Fetches & Supabase Realtime Subscriptions
// =============================================================================

export interface WorkspaceSnapshot {
  restaurant: RestaurantDoc | null;
  categories: CategoryDoc[];
  menuItems: MenuItemDoc[];
  gallery: GalleryImageDoc[];
  promotions: PromotionDoc[];
  reviews: ReviewDoc[];
  activityLogs: ActivityLogDoc[];
  profiles: AdminProfileDoc[];
}

export async function fetchPublicWorkspace(
  restaurantId = DEFAULT_RESTAURANT_ID
): Promise<Omit<WorkspaceSnapshot, 'activityLogs' | 'profiles'>> {
  if (!supabase) {
    return {
      restaurant: null,
      categories: [],
      menuItems: [],
      gallery: [],
      promotions: [],
      reviews: [],
    };
  }

  const restaurant = await fetchRestaurantWithHours(restaurantId);
  if (!restaurant || !restaurant.isPublished) {
    return {
      restaurant: null,
      categories: [],
      menuItems: [],
      gallery: [],
      promotions: [],
      reviews: [],
    };
  }

  const [catsRes, menuRes, galRes, promosRes, revsRes] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('gallery')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('sort_order', { ascending: true }),
    supabase
      .from('promotions')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true),
    supabase
      .from('reviews')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('is_published', true),
  ]);

  return {
    restaurant,
    categories: ((catsRes.data || []) as CategoryRow[]).map(mapCategoryRow),
    menuItems: ((menuRes.data || []) as MenuItemRow[]).map(mapMenuItemRow),
    gallery: ((galRes.data || []) as GalleryRow[]).map(mapGalleryRow),
    promotions: ((promosRes.data || []) as PromotionRow[]).map(mapPromotionRow),
    reviews: ((revsRes.data || []) as ReviewRow[]).map(mapReviewRow),
  };
}

export async function fetchAdminWorkspace(
  restaurantId = DEFAULT_RESTAURANT_ID
): Promise<WorkspaceSnapshot> {
  const client = requireSupabase();
  const restaurant = await fetchRestaurantWithHours(restaurantId);

  const [catsRes, menuRes, galRes, promosRes, revsRes, logsRes, profilesRes] =
    await Promise.all([
      client
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order', { ascending: true }),
      client
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order', { ascending: true }),
      client
        .from('gallery')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('sort_order', { ascending: true }),
      client
        .from('promotions')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false }),
      client
        .from('reviews')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false }),
      client
        .from('activity_logs')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })
        .limit(25),
      client
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true }),
    ]);

  return {
    restaurant,
    categories: ((catsRes.data || []) as CategoryRow[]).map(mapCategoryRow),
    menuItems: ((menuRes.data || []) as MenuItemRow[]).map(mapMenuItemRow),
    gallery: ((galRes.data || []) as GalleryRow[]).map(mapGalleryRow),
    promotions: ((promosRes.data || []) as PromotionRow[]).map(mapPromotionRow),
    reviews: ((revsRes.data || []) as ReviewRow[]).map(mapReviewRow),
    activityLogs: ((logsRes.data || []) as ActivityLogRow[]).map(
      mapActivityLogRow
    ),
    profiles: ((profilesRes.data || []) as ProfileRow[]).map(mapProfileRow),
  };
}

export function subscribeRealtimeTables(
  channelName: string,
  tables: string[],
  onChange: () => void
): () => void {
  if (!supabase) return () => {};

  let timer: number | null = null;
  const triggerDebounced = () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      onChange();
    }, 180);
  };

  let channel: RealtimeChannel = supabase.channel(channelName);
  for (const table of tables) {
    channel = channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table },
      triggerDebounced
    );
  }

  channel.subscribe();

  return () => {
    if (timer !== null) window.clearTimeout(timer);
    if (supabase) {
      void supabase.removeChannel(channel);
    }
  };
}

// =============================================================================
// Restaurant Profile, Opening Hours, Appearance & Publish Mutations
// =============================================================================

export async function updateRestaurantFields(
  restaurantId: string,
  userId: string,
  patch: Partial<Omit<RestaurantDoc, 'id' | 'ownerId' | 'createdAt'>>,
  logMeta: { action: string; description: string }
): Promise<void> {
  const client = requireSupabase();
  const dbPatch: Record<string, unknown> = {};

  if (patch.name !== undefined)
    dbPatch.name = clip(patch.name, FIELD_LIMITS.name) || 'Demo Resto';
  if (patch.slug !== undefined) {
    dbPatch.slug =
      clip(patch.slug, FIELD_LIMITS.slug)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-') || restaurantId;
  }
  if (patch.tagline !== undefined)
    dbPatch.tagline = clip(patch.tagline, FIELD_LIMITS.tagline);
  if (patch.heroHeading !== undefined)
    dbPatch.hero_heading = clip(patch.heroHeading, FIELD_LIMITS.heroHeading);
  if (patch.shortDescription !== undefined)
    dbPatch.short_description = clip(
      patch.shortDescription,
      FIELD_LIMITS.shortDescription
    );
  if (patch.description !== undefined)
    dbPatch.description = clip(patch.description, FIELD_LIMITS.description);
  if (patch.address !== undefined)
    dbPatch.address = clip(patch.address, FIELD_LIMITS.address);
  if (patch.phone !== undefined)
    dbPatch.phone = clip(patch.phone, FIELD_LIMITS.phone);
  if (patch.whatsapp !== undefined)
    dbPatch.whatsapp = clip(patch.whatsapp, FIELD_LIMITS.whatsapp);
  if (patch.email !== undefined)
    dbPatch.email = clip(patch.email, FIELD_LIMITS.email);
  if (patch.websiteDomain !== undefined)
    dbPatch.website_domain = clip(
      patch.websiteDomain,
      FIELD_LIMITS.websiteDomain
    );
  if (patch.googleMapsUrl !== undefined)
    dbPatch.google_maps_url = sanitizeExternalUrl(
      patch.googleMapsUrl,
      FIELD_LIMITS.googleMapsUrl
    );
  if (patch.logoUrl !== undefined)
    dbPatch.logo_url = sanitizeExternalUrl(patch.logoUrl, FIELD_LIMITS.url);
  if (patch.coverImageUrl !== undefined)
    dbPatch.cover_image_url = sanitizeExternalUrl(
      patch.coverImageUrl,
      FIELD_LIMITS.url
    );
  if (patch.socialLinks !== undefined) {
    dbPatch.social_links = {
      instagram: sanitizeExternalUrl(patch.socialLinks.instagram),
      facebook: sanitizeExternalUrl(patch.socialLinks.facebook),
      x: sanitizeExternalUrl(patch.socialLinks.x),
    };
  }
  if (patch.themeSettings !== undefined)
    dbPatch.theme_settings = patch.themeSettings;
  if (patch.isPublished !== undefined)
    dbPatch.is_published = Boolean(patch.isPublished);

  if (Object.keys(dbPatch).length > 0) {
    const { error } = await client
      .from('restaurants')
      .update(dbPatch)
      .eq('id', restaurantId);
    if (error) throw new Error(error.message);
  }

  if (patch.openingHours !== undefined) {
    const rows = DAY_KEYS.map((day) => ({
      id: `${restaurantId}-${day}`,
      restaurant_id: restaurantId,
      day_of_week: day,
      open_time: patch.openingHours![day].open,
      close_time: patch.openingHours![day].close,
      is_closed: Boolean(patch.openingHours![day].closed),
    }));
    const { error } = await client
      .from('opening_hours')
      .upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  await logActivity({
    restaurantId,
    userId,
    action: logMeta.action,
    description: logMeta.description,
  });
}

export async function setRestaurantPublishedState(
  restaurantId: string,
  userId: string,
  isPublished: boolean
): Promise<void> {
  await updateRestaurantFields(
    restaurantId,
    userId,
    { isPublished },
    {
      action: isPublished ? 'WEBSITE_PUBLISHED' : 'WEBSITE_UNPUBLISHED',
      description: isPublished
        ? 'Published restaurant website to public visitors.'
        : 'Unpublished restaurant website (draft mode).',
    }
  );
}

// =============================================================================
// Menu Item Mutations
// =============================================================================

export async function createMenuItem(params: {
  restaurantId: string;
  userId: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
}): Promise<string> {
  const client = requireSupabase();
  const id = safeId('item');
  const cleanPrice = Math.max(0, Math.min(100000, Number(params.price) || 0));

  const { error } = await client.from('menu_items').insert({
    id,
    restaurant_id: params.restaurantId,
    category_id: params.categoryId || null,
    name: clip(params.name, FIELD_LIMITS.itemName),
    description: clip(params.description, FIELD_LIMITS.itemDescription),
    price: cleanPrice,
    image_url: sanitizeExternalUrl(params.imageUrl, FIELD_LIMITS.url),
    is_available: Boolean(params.isAvailable),
    is_featured: Boolean(params.isFeatured),
    sort_order: Math.max(0, Math.min(10000, params.sortOrder)),
  });
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'MENU_ITEM_ADDED',
    description: `Added menu item "${clip(params.name, 60)}" (₹${cleanPrice}).`,
  });
  return id;
}

export async function updateMenuItem(params: {
  restaurantId: string;
  userId: string;
  itemId: string;
  patch: Partial<
    Pick<
      MenuItemDoc,
      | 'name'
      | 'description'
      | 'price'
      | 'categoryId'
      | 'imageUrl'
      | 'isAvailable'
      | 'isFeatured'
      | 'sortOrder'
    >
  >;
  logNote?: string;
}): Promise<void> {
  const client = requireSupabase();
  const dbPatch: Record<string, unknown> = {};

  if (params.patch.name !== undefined)
    dbPatch.name = clip(params.patch.name, FIELD_LIMITS.itemName);
  if (params.patch.description !== undefined)
    dbPatch.description = clip(
      params.patch.description,
      FIELD_LIMITS.itemDescription
    );
  if (params.patch.price !== undefined)
    dbPatch.price = Math.max(
      0,
      Math.min(100000, Number(params.patch.price) || 0)
    );
  if (params.patch.categoryId !== undefined)
    dbPatch.category_id = params.patch.categoryId || null;
  if (params.patch.imageUrl !== undefined)
    dbPatch.image_url = sanitizeExternalUrl(
      params.patch.imageUrl,
      FIELD_LIMITS.url
    );
  if (params.patch.isAvailable !== undefined)
    dbPatch.is_available = Boolean(params.patch.isAvailable);
  if (params.patch.isFeatured !== undefined)
    dbPatch.is_featured = Boolean(params.patch.isFeatured);
  if (params.patch.sortOrder !== undefined)
    dbPatch.sort_order = Math.max(0, Math.min(10000, params.patch.sortOrder));

  const { error } = await client
    .from('menu_items')
    .update(dbPatch)
    .eq('id', params.itemId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'MENU_ITEM_UPDATED',
    description: params.logNote || `Updated menu item (${params.itemId}).`,
  });
}

export async function deleteMenuItem(params: {
  restaurantId: string;
  userId: string;
  itemId: string;
  itemName: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('menu_items')
    .delete()
    .eq('id', params.itemId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'MENU_ITEM_DELETED',
    description: `Deleted menu item "${clip(params.itemName, 60)}".`,
  });
}

export async function reorderTableItems(params: {
  restaurantId: string;
  table: 'menu_items' | 'categories' | 'gallery';
  orderedIds: string[];
}): Promise<void> {
  const client = requireSupabase();
  await Promise.all(
    params.orderedIds.map(async (id, index) => {
      const { error } = await client
        .from(params.table)
        .update({ sort_order: index })
        .eq('id', id)
        .eq('restaurant_id', params.restaurantId);
      if (error) throw new Error(error.message);
    })
  );
  notifyLocalWorkspaceChange();
}

// =============================================================================
// Category Mutations
// =============================================================================

export async function createCategory(params: {
  restaurantId: string;
  userId: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}): Promise<string> {
  const client = requireSupabase();
  const id = safeId('cat');
  const { error } = await client.from('categories').insert({
    id,
    restaurant_id: params.restaurantId,
    name: clip(params.name, FIELD_LIMITS.categoryName),
    description: clip(params.description, FIELD_LIMITS.categoryDescription),
    sort_order: Math.max(0, Math.min(10000, params.sortOrder)),
    is_active: Boolean(params.isActive),
  });
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'CATEGORY_ADDED',
    description: `Created category "${clip(params.name, 50)}".`,
  });
  return id;
}

export async function updateCategory(params: {
  restaurantId: string;
  userId: string;
  categoryId: string;
  patch: Partial<Pick<CategoryDoc, 'name' | 'description' | 'isActive' | 'sortOrder'>>;
}): Promise<void> {
  const client = requireSupabase();
  const dbPatch: Record<string, unknown> = {};
  if (params.patch.name !== undefined)
    dbPatch.name = clip(params.patch.name, FIELD_LIMITS.categoryName);
  if (params.patch.description !== undefined)
    dbPatch.description = clip(
      params.patch.description,
      FIELD_LIMITS.categoryDescription
    );
  if (params.patch.isActive !== undefined)
    dbPatch.is_active = Boolean(params.patch.isActive);
  if (params.patch.sortOrder !== undefined)
    dbPatch.sort_order = Math.max(0, Math.min(10000, params.patch.sortOrder));

  const { error } = await client
    .from('categories')
    .update(dbPatch)
    .eq('id', params.categoryId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'CATEGORY_UPDATED',
    description: `Updated category "${clip(params.patch.name || params.categoryId, 50)}".`,
  });
}

export async function deleteCategoryWithReassignment(params: {
  restaurantId: string;
  userId: string;
  categoryId: string;
  categoryName: string;
  reassignToCategoryId?: string;
  affectedItemIds: string[];
}): Promise<void> {
  const client = requireSupabase();

  if (params.affectedItemIds.length > 0 && params.reassignToCategoryId) {
    const { error: moveErr } = await client
      .from('menu_items')
      .update({ category_id: params.reassignToCategoryId })
      .in('id', params.affectedItemIds)
      .eq('restaurant_id', params.restaurantId);
    if (moveErr) throw new Error(moveErr.message);
  }

  const { error: delErr } = await client
    .from('categories')
    .delete()
    .eq('id', params.categoryId)
    .eq('restaurant_id', params.restaurantId);
  if (delErr) throw new Error(delErr.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'CATEGORY_DELETED',
    description:
      params.affectedItemIds.length > 0
        ? `Deleted category "${params.categoryName}" and reassigned ${params.affectedItemIds.length} dish(es).`
        : `Deleted category "${params.categoryName}".`,
  });
}

// =============================================================================
// Gallery Mutations
// =============================================================================

export async function createGalleryImage(params: {
  restaurantId: string;
  userId: string;
  imageUrl: string;
  storagePath: string;
  title: string;
  category: GalleryCategory;
  caption: string;
  sortOrder: number;
}): Promise<string> {
  const client = requireSupabase();
  const id = safeId('img');
  const { error } = await client.from('gallery').insert({
    id,
    restaurant_id: params.restaurantId,
    image_url: sanitizeExternalUrl(params.imageUrl, FIELD_LIMITS.url),
    storage_path: clip(params.storagePath, FIELD_LIMITS.storagePath),
    title: clip(params.title || 'Restaurant Photo', FIELD_LIMITS.galleryTitle),
    category: params.category,
    caption: clip(params.caption, FIELD_LIMITS.galleryCaption),
    is_cover: false,
    sort_order: Math.max(0, Math.min(10000, params.sortOrder)),
  });
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'GALLERY_IMAGE_ADDED',
    description: `Added gallery image "${clip(params.title || 'Photo', 60)}".`,
  });
  return id;
}

export async function setCoverImageFromGallery(params: {
  restaurantId: string;
  userId: string;
  imageId: string;
  imageUrl: string;
}): Promise<void> {
  const client = requireSupabase();

  const { error: resetErr } = await client
    .from('gallery')
    .update({ is_cover: false })
    .eq('restaurant_id', params.restaurantId);
  if (resetErr) throw new Error(resetErr.message);

  const { error: setErr } = await client
    .from('gallery')
    .update({ is_cover: true })
    .eq('id', params.imageId)
    .eq('restaurant_id', params.restaurantId);
  if (setErr) throw new Error(setErr.message);

  const { error: restErr } = await client
    .from('restaurants')
    .update({
      cover_image_url: sanitizeExternalUrl(params.imageUrl, FIELD_LIMITS.url),
    })
    .eq('id', params.restaurantId);
  if (restErr) throw new Error(restErr.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'COVER_IMAGE_UPDATED',
    description: 'Updated restaurant hero cover image from gallery.',
  });
}

export async function deleteGalleryImageDoc(params: {
  restaurantId: string;
  userId: string;
  imageId: string;
  title?: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('gallery')
    .delete()
    .eq('id', params.imageId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'GALLERY_IMAGE_DELETED',
    description: `Removed gallery image "${clip(params.title || params.imageId, 60)}".`,
  });
}

// =============================================================================
// Promotion Mutations
// =============================================================================

export async function createPromotion(params: {
  restaurantId: string;
  userId: string;
  title: string;
  description: string;
  discountText: string;
  bannerUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}): Promise<string> {
  const client = requireSupabase();
  const id = safeId('promo');
  const { error } = await client.from('promotions').insert({
    id,
    restaurant_id: params.restaurantId,
    title: clip(params.title, FIELD_LIMITS.promoTitle),
    description: clip(params.description, FIELD_LIMITS.promoDescription),
    discount_text: clip(params.discountText, FIELD_LIMITS.promoDiscount),
    banner_url: sanitizeExternalUrl(params.bannerUrl, FIELD_LIMITS.url),
    start_date: clip(params.startDate, FIELD_LIMITS.dateString),
    end_date: clip(params.endDate, FIELD_LIMITS.dateString),
    is_active: Boolean(params.isActive),
  });
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'PROMOTION_CREATED',
    description: `Created promotion "${clip(params.title, 60)}".`,
  });
  return id;
}

export async function updatePromotion(params: {
  restaurantId: string;
  userId: string;
  promotionId: string;
  patch: Partial<
    Pick<
      PromotionDoc,
      | 'title'
      | 'description'
      | 'discountText'
      | 'bannerUrl'
      | 'startDate'
      | 'endDate'
      | 'isActive'
    >
  >;
}): Promise<void> {
  const client = requireSupabase();
  const dbPatch: Record<string, unknown> = {};
  if (params.patch.title !== undefined)
    dbPatch.title = clip(params.patch.title, FIELD_LIMITS.promoTitle);
  if (params.patch.description !== undefined)
    dbPatch.description = clip(
      params.patch.description,
      FIELD_LIMITS.promoDescription
    );
  if (params.patch.discountText !== undefined)
    dbPatch.discount_text = clip(
      params.patch.discountText,
      FIELD_LIMITS.promoDiscount
    );
  if (params.patch.bannerUrl !== undefined)
    dbPatch.banner_url = sanitizeExternalUrl(
      params.patch.bannerUrl,
      FIELD_LIMITS.url
    );
  if (params.patch.startDate !== undefined)
    dbPatch.start_date = clip(params.patch.startDate, FIELD_LIMITS.dateString);
  if (params.patch.endDate !== undefined)
    dbPatch.end_date = clip(params.patch.endDate, FIELD_LIMITS.dateString);
  if (params.patch.isActive !== undefined)
    dbPatch.is_active = Boolean(params.patch.isActive);

  const { error } = await client
    .from('promotions')
    .update(dbPatch)
    .eq('id', params.promotionId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'PROMOTION_UPDATED',
    description: `Updated promotion "${clip(params.patch.title || params.promotionId, 60)}".`,
  });
}

export async function deletePromotion(params: {
  restaurantId: string;
  userId: string;
  promotionId: string;
  title: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('promotions')
    .delete()
    .eq('id', params.promotionId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'PROMOTION_DELETED',
    description: `Deleted promotion "${clip(params.title, 60)}".`,
  });
}

// =============================================================================
// Reviews Mutations
// =============================================================================

export async function createReview(params: {
  restaurantId: string;
  userId: string;
  author: string;
  visitContext: string;
  quote: string;
  rating: number;
  isPublished: boolean;
}): Promise<string> {
  const client = requireSupabase();
  const id = safeId('rev');
  const { error } = await client.from('reviews').insert({
    id,
    restaurant_id: params.restaurantId,
    author: clip(params.author, FIELD_LIMITS.reviewAuthor),
    visit_context: clip(params.visitContext, FIELD_LIMITS.reviewContext),
    quote: clip(params.quote, FIELD_LIMITS.reviewQuote),
    rating: Math.max(1, Math.min(5, Math.round(params.rating))),
    is_published: Boolean(params.isPublished),
  });
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'REVIEW_ADDED',
    description: `Added guest review from "${clip(params.author, 50)}".`,
  });
  return id;
}

export async function updateReview(params: {
  restaurantId: string;
  userId: string;
  reviewId: string;
  patch: Partial<
    Pick<ReviewDoc, 'author' | 'visitContext' | 'quote' | 'rating' | 'isPublished'>
  >;
}): Promise<void> {
  const client = requireSupabase();
  const dbPatch: Record<string, unknown> = {};
  if (params.patch.author !== undefined)
    dbPatch.author = clip(params.patch.author, FIELD_LIMITS.reviewAuthor);
  if (params.patch.visitContext !== undefined)
    dbPatch.visit_context = clip(
      params.patch.visitContext,
      FIELD_LIMITS.reviewContext
    );
  if (params.patch.quote !== undefined)
    dbPatch.quote = clip(params.patch.quote, FIELD_LIMITS.reviewQuote);
  if (params.patch.rating !== undefined)
    dbPatch.rating = Math.max(1, Math.min(5, Math.round(params.patch.rating)));
  if (params.patch.isPublished !== undefined)
    dbPatch.is_published = Boolean(params.patch.isPublished);

  const { error } = await client
    .from('reviews')
    .update(dbPatch)
    .eq('id', params.reviewId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'REVIEW_UPDATED',
    description: `Updated review (${params.reviewId}).`,
  });
}

export async function deleteReview(params: {
  restaurantId: string;
  userId: string;
  reviewId: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('reviews')
    .delete()
    .eq('id', params.reviewId)
    .eq('restaurant_id', params.restaurantId);
  if (error) throw new Error(error.message);

  await logActivity({
    restaurantId: params.restaurantId,
    userId: params.userId,
    action: 'REVIEW_DELETED',
    description: `Removed guest review (${params.reviewId}).`,
  });
}

// =============================================================================
// Team / Profile Role Management (Enforced by PostgreSQL RLS: Owners Only)
// =============================================================================

export async function upsertAuthorizedProfile(params: {
  userId: string;
  email: string;
  role: 'owner' | 'admin' | 'manager' | 'viewer';
  restaurantId: string;
}): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('profiles').upsert(
    {
      id: clip(params.userId, FIELD_LIMITS.id),
      email: clip(params.email, FIELD_LIMITS.email).toLowerCase(),
      role: params.role,
      is_active: true,
      restaurant_id: clip(params.restaurantId, FIELD_LIMITS.id),
    },
    { onConflict: 'id' }
  );
  if (error) throw new Error(error.message);
  notifyLocalWorkspaceChange();
}

export async function updateProfileRole(params: {
  profileId: string;
  role: ProfileRole;
  isActive?: boolean;
}): Promise<void> {
  const client = requireSupabase();
  const patch: Record<string, unknown> = { role: params.role };
  if (params.isActive !== undefined) patch.is_active = params.isActive;
  const { error } = await client
    .from('profiles')
    .update(patch)
    .eq('id', params.profileId);
  if (error) throw new Error(error.message);
  notifyLocalWorkspaceChange();
}

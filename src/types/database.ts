export const FIELD_LIMITS = {
  id: 128,
  name: 100,
  slug: 100,
  tagline: 160,
  heroHeading: 160,
  shortDescription: 300,
  description: 1500,
  address: 300,
  phone: 40,
  whatsapp: 40,
  email: 200,
  websiteDomain: 200,
  googleMapsUrl: 500,
  url: 1000,
  itemName: 120,
  itemDescription: 600,
  categoryName: 80,
  categoryDescription: 300,
  galleryTitle: 100,
  galleryCaption: 300,
  storagePath: 500,
  promoTitle: 120,
  promoDescription: 500,
  promoDiscount: 80,
  dateString: 32,
  reviewAuthor: 80,
  reviewContext: 120,
  reviewQuote: 500,
  logAction: 80,
  logDescription: 400,
} as const;

export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const DAY_KEYS: DayKey[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const DAY_LABELS: Record<DayKey, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export type WeeklyOpeningHours = Record<DayKey, DayHours>;

export interface SocialLinksData {
  instagram: string;
  facebook: string;
  x: string;
}

export interface HomepageSectionsToggle {
  highlights: boolean;
  about: boolean;
  menu: boolean;
  promotions: boolean;
  gallery: boolean;
  testimonials: boolean;
  location: boolean;
  contact: boolean;
  newsletter: boolean;
}

export interface ThemeSettingsData {
  primaryColor: string;
  accentColor: string;
  defaultUiStyle: 'classic' | 'cushion';
  sections: HomepageSectionsToggle;
}

export interface RestaurantDoc {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  tagline?: string;
  heroHeading?: string;
  shortDescription?: string;
  description: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email: string;
  websiteDomain?: string;
  googleMapsUrl?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  openingHours: WeeklyOpeningHours;
  socialLinks: SocialLinksData;
  themeSettings: ThemeSettingsData;
  isPublished: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface MenuItemDoc {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface CategoryDoc {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type GalleryCategory = 'Ambience' | 'Culinary' | 'Desserts' | 'Dining';

export interface GalleryImageDoc {
  id: string;
  restaurantId: string;
  imageUrl: string;
  storagePath: string;
  title?: string;
  category?: GalleryCategory;
  caption: string;
  isCover?: boolean;
  sortOrder: number;
  createdAt?: string | null;
}

export interface PromotionDoc {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  discountText?: string;
  bannerUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ReviewDoc {
  id: string;
  restaurantId: string;
  author: string;
  visitContext: string;
  quote: string;
  rating: number;
  isPublished: boolean;
  createdAt?: string | null;
}

export interface ActivityLogDoc {
  id: string;
  restaurantId: string;
  action: string;
  description: string;
  createdAt?: string | null;
  userId: string;
}

export type ProfileRole = 'owner' | 'admin' | 'manager' | 'viewer';

export interface AdminProfileDoc {
  id: string;
  email: string;
  fullName: string;
  role: ProfileRole;
  isActive: boolean;
  restaurantId: string;
  createdAt?: string | null;
}

/**
 * Validates user-supplied URLs so javascript: or data: payloads are never persisted or navigated.
 */
export function sanitizeExternalUrl(raw: string | undefined, maxLen: number = FIELD_LIMITS.url): string {
  const trimmed = (raw ?? '').trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, maxLen);
    }
    return '';
  } catch {
    return '';
  }
}

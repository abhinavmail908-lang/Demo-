import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import {
  RESTAURANT_CONFIG,
  type GalleryItem,
  type MenuItem,
  type TestimonialItem,
} from '../config/restaurantConfig';
import {
  DEFAULT_RESTAURANT_ID,
  isSupabaseConfigured,
  requireSupabase,
  supabase,
} from '../lib/supabase';
import {
  checkOwnerAuthorization,
  createDefaultThemeSettings,
  fetchPublicWorkspace,
  formatOpeningHoursSummary,
  subscribeRealtimeTables,
} from '../services/restaurantService';
import type {
  CategoryDoc,
  GalleryImageDoc,
  HomepageSectionsToggle,
  MenuItemDoc,
  ProfileRole,
  PromotionDoc,
  RestaurantDoc,
  ReviewDoc,
} from '../types/database';

export interface PublicSiteData {
  isLiveFromDatabase: boolean;
  isPublished: boolean;
  restaurantId: string;
  name: string;
  tagline: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroImage: string;
  logoUrl: string;
  shortDescription: string;
  description: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  googleMapsUrl: string;
  openingHoursSummary: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    x: string;
  };
  sections: HomepageSectionsToggle;
  menuCategories: string[];
  menuItems: MenuItem[];
  galleryItems: GalleryItem[];
  promotions: PromotionDoc[];
  testimonials: TestimonialItem[];
}

interface RestaurantDataContextValue {
  // Supabase Auth & Authorization state
  user: User | null;
  authReady: boolean;
  isAuthorizedOwner: boolean;
  ownerRole: ProfileRole | null;
  isConfigured: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logoutOwner: () => Promise<void>;

  // Live public storefront data (merges Supabase when published, otherwise falls back cleanly)
  publicData: PublicSiteData;
}

const RestaurantDataContext = createContext<RestaurantDataContextValue | null>(
  null
);

export function RestaurantDataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [isAuthorizedOwner, setIsAuthorizedOwner] = useState(false);
  const [ownerRole, setOwnerRole] = useState<ProfileRole | null>(null);

  // Live Supabase public snapshots
  const [liveRestaurant, setLiveRestaurant] = useState<RestaurantDoc | null>(
    null
  );
  const [liveCategories, setLiveCategories] = useState<CategoryDoc[]>([]);
  const [liveMenuItems, setLiveMenuItems] = useState<MenuItemDoc[]>([]);
  const [liveGallery, setLiveGallery] = useState<GalleryImageDoc[]>([]);
  const [livePromotions, setLivePromotions] = useState<PromotionDoc[]>([]);
  const [liveReviews, setLiveReviews] = useState<ReviewDoc[]>([]);

  const syncUserAuthorization = useCallback(async (nextUser: User | null) => {
    setUser(nextUser);
    if (nextUser) {
      const res = await checkOwnerAuthorization(nextUser);
      setIsAuthorizedOwner(res.authorized);
      setOwnerRole(res.role);
    } else {
      setIsAuthorizedOwner(false);
      setOwnerRole(null);
    }
    setAuthReady(true);
  }, []);

  // Supabase Auth session listener
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          void syncUserAuthorization(data.session?.user ?? null);
        }
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) {
          void syncUserAuthorization(session?.user ?? null);
        }
      }
    );

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, [syncUserAuthorization]);

  // Fetch + subscribe to public storefront tables via Supabase Realtime
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const loadPublic = async () => {
      try {
        const snapshot = await fetchPublicWorkspace(DEFAULT_RESTAURANT_ID);
        if (!active) return;
        setLiveRestaurant(snapshot.restaurant);
        setLiveCategories(snapshot.categories);
        setLiveMenuItems(snapshot.menuItems);
        setLiveGallery(snapshot.gallery);
        setLivePromotions(snapshot.promotions);
        setLiveReviews(snapshot.reviews);
      } catch {
        // Keep graceful fallback to built-in Demo Resto content if schema isn't migrated yet
      }
    };

    void loadPublic();

    const unsubscribe = subscribeRealtimeTables(
      'public-storefront-live',
      [
        'restaurants',
        'opening_hours',
        'categories',
        'menu_items',
        'gallery',
        'promotions',
        'reviews',
      ],
      () => {
        void loadPublic();
      }
    );

    const handleLocalRefresh = () => {
      void loadPublic();
    };
    window.addEventListener('demoresto:workspace-refresh', handleLocalRefresh);

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('demoresto:workspace-refresh', handleLocalRefresh);
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const client = requireSupabase();
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/admin57`
        : undefined;
    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) throw error;
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const client = requireSupabase();
      const { error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    },
    []
  );

  const sendResetEmail = useCallback(async (email: string) => {
    const client = requireSupabase();
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/admin57`
        : undefined;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) throw error;
  }, []);

  const logoutOwner = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const publicData = useMemo<PublicSiteData>(() => {
    const defaultSections = createDefaultThemeSettings().sections;

    // Fallback cleanly to built-in Demo Resto data when Supabase isn't configured or seeded yet
    if (!liveRestaurant || !liveRestaurant.isPublished) {
      return {
        isLiveFromDatabase: false,
        isPublished: true,
        restaurantId: DEFAULT_RESTAURANT_ID,
        name: RESTAURANT_CONFIG.brand.name,
        tagline: RESTAURANT_CONFIG.brand.tagline,
        heroHeadlineLine1: RESTAURANT_CONFIG.hero.headlineLine1,
        heroHeadlineLine2: RESTAURANT_CONFIG.hero.headlineLine2,
        heroImage: RESTAURANT_CONFIG.hero.backgroundImage,
        logoUrl: '',
        shortDescription: RESTAURANT_CONFIG.brand.shortDescription,
        description: RESTAURANT_CONFIG.brand.description,
        address: RESTAURANT_CONFIG.contact.fullAddress,
        phone: RESTAURANT_CONFIG.contact.phone,
        whatsapp: RESTAURANT_CONFIG.contact.phone,
        email: RESTAURANT_CONFIG.contact.email,
        googleMapsUrl: '',
        openingHoursSummary: RESTAURANT_CONFIG.contact.openingHoursFull,
        socialLinks: { instagram: '', facebook: '', x: '' },
        sections: defaultSections,
        menuCategories: [...RESTAURANT_CONFIG.menuCategories],
        menuItems: RESTAURANT_CONFIG.menuItems,
        galleryItems: RESTAURANT_CONFIG.galleryItems,
        promotions: [],
        testimonials: RESTAURANT_CONFIG.testimonials,
      };
    }

    const catMap = new Map<string, string>();
    liveCategories.forEach((c) => catMap.set(c.id, c.name));

    const resolvedCategories =
      liveCategories.length > 0
        ? ['All', ...liveCategories.map((c) => c.name)]
        : [...RESTAURANT_CONFIG.menuCategories];

    const staticById = new Map(
      RESTAURANT_CONFIG.menuItems.map((m) => [m.id, m])
    );
    const resolvedMenuItems: MenuItem[] =
      liveMenuItems.length > 0
        ? liveMenuItems.map((item) => {
            const fallback = staticById.get(item.id);
            const categoryName = (catMap.get(item.categoryId) ||
              fallback?.category ||
              'Main Course') as MenuItem['category'];
            return {
              id: item.id,
              name: item.name,
              category: categoryName,
              price: item.price,
              priceFormatted: `₹${item.price}`,
              shortDescription: item.description,
              fullDescription: item.description,
              ingredients: fallback?.ingredients || [
                'Freshly Prepared',
                'Chef Selected',
              ],
              prepTime: fallback?.prepTime || '15 mins',
              dietary: 'Vegetarian',
              servingNote: `Live Menu Item · ${liveRestaurant.name}`,
              image: item.imageUrl || fallback?.image,
              illustrationId: !item.imageUrl
                ? fallback?.illustrationId
                : undefined,
              featured: item.isFeatured,
              isDemo: true,
            };
          })
        : RESTAURANT_CONFIG.menuItems;

    const resolvedGallery: GalleryItem[] =
      liveGallery.length > 0
        ? liveGallery.map((g, idx) => ({
            id: g.id,
            title: g.title || `Moment ${idx + 1}`,
            category: g.category || 'Ambience',
            caption: g.caption || '',
            image: g.imageUrl,
            alt: g.title || g.caption || `${liveRestaurant.name} gallery photo`,
            spanClass:
              idx === 0
                ? 'md:col-span-2 md:row-span-2'
                : idx === 3
                  ? 'md:col-span-2'
                  : undefined,
          }))
        : RESTAURANT_CONFIG.galleryItems;

    const resolvedTestimonials: TestimonialItem[] =
      liveReviews.length > 0
        ? liveReviews.map((r) => ({
            id: r.id,
            quote: r.quote,
            author: r.author,
            visitContext: r.visitContext || 'Verified Guest Review',
            rating: r.rating,
            demoLabel: `Rating ${r.rating.toFixed(1)} / 5`,
          }))
        : RESTAURANT_CONFIG.testimonials;

    const rawHeading = liveRestaurant.heroHeading?.trim() || '';
    let heroLine1 = RESTAURANT_CONFIG.hero.headlineLine1;
    let heroLine2 = RESTAURANT_CONFIG.hero.headlineLine2;
    if (rawHeading) {
      const commaIdx = rawHeading.indexOf(',');
      if (commaIdx > 0 && commaIdx < rawHeading.length - 1) {
        heroLine1 = rawHeading.slice(0, commaIdx + 1).trim();
        heroLine2 = rawHeading.slice(commaIdx + 1).trim();
      } else {
        const words = rawHeading.split(' ');
        const mid = Math.ceil(words.length / 2);
        heroLine1 = words.slice(0, mid).join(' ');
        heroLine2 = words.slice(mid).join(' ') || liveRestaurant.tagline || '';
      }
    }

    return {
      isLiveFromDatabase: true,
      isPublished: liveRestaurant.isPublished,
      restaurantId: liveRestaurant.id,
      name: liveRestaurant.name,
      tagline: liveRestaurant.tagline || RESTAURANT_CONFIG.brand.tagline,
      heroHeadlineLine1: heroLine1,
      heroHeadlineLine2: heroLine2,
      heroImage:
        liveRestaurant.coverImageUrl || RESTAURANT_CONFIG.hero.backgroundImage,
      logoUrl: liveRestaurant.logoUrl || '',
      shortDescription:
        liveRestaurant.shortDescription ||
        RESTAURANT_CONFIG.brand.shortDescription,
      description:
        liveRestaurant.description || RESTAURANT_CONFIG.brand.description,
      address: liveRestaurant.address || RESTAURANT_CONFIG.contact.fullAddress,
      phone: liveRestaurant.phone || RESTAURANT_CONFIG.contact.phone,
      whatsapp:
        liveRestaurant.whatsapp ||
        liveRestaurant.phone ||
        RESTAURANT_CONFIG.contact.phone,
      email: liveRestaurant.email || RESTAURANT_CONFIG.contact.email,
      googleMapsUrl: liveRestaurant.googleMapsUrl || '',
      openingHoursSummary: liveRestaurant.openingHours
        ? formatOpeningHoursSummary(liveRestaurant.openingHours)
        : RESTAURANT_CONFIG.contact.openingHoursFull,
      socialLinks: {
        instagram: liveRestaurant.socialLinks?.instagram || '',
        facebook: liveRestaurant.socialLinks?.facebook || '',
        x: liveRestaurant.socialLinks?.x || '',
      },
      sections: {
        ...defaultSections,
        ...(liveRestaurant.themeSettings?.sections || {}),
      },
      menuCategories: resolvedCategories,
      menuItems: resolvedMenuItems,
      galleryItems: resolvedGallery,
      promotions: livePromotions,
      testimonials: resolvedTestimonials,
    };
  }, [
    liveRestaurant,
    liveCategories,
    liveMenuItems,
    liveGallery,
    livePromotions,
    liveReviews,
  ]);

  const value = useMemo<RestaurantDataContextValue>(
    () => ({
      user,
      authReady,
      isAuthorizedOwner,
      ownerRole,
      isConfigured: isSupabaseConfigured,
      signInWithGoogle,
      signInWithEmail,
      sendResetEmail,
      logoutOwner,
      publicData,
    }),
    [
      user,
      authReady,
      isAuthorizedOwner,
      ownerRole,
      signInWithGoogle,
      signInWithEmail,
      sendResetEmail,
      logoutOwner,
      publicData,
    ]
  );

  return (
    <RestaurantDataContext.Provider value={value}>
      {children}
    </RestaurantDataContext.Provider>
  );
}

export function useRestaurantData(): RestaurantDataContextValue {
  const ctx = useContext(RestaurantDataContext);
  if (!ctx) {
    throw new Error(
      'useRestaurantData must be used within a RestaurantDataProvider'
    );
  }
  return ctx;
}

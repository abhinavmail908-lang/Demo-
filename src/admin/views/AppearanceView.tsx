import { useEffect, useState } from 'react';
import {
  LayoutTemplate,
  Loader2,
  Monitor,
  Save,
  Smartphone,
  Star,
} from 'lucide-react';
import type {
  HomepageSectionsToggle,
  MenuItemDoc,
  RestaurantDoc,
} from '../../types/database';
import {
  createDefaultThemeSettings,
  updateMenuItem,
  updateRestaurantFields,
} from '../../services/restaurantService';
import { ImageUploader } from '../components/ImageUploader';
import type { NotifyFn } from '../types';

interface AppearanceViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  menuItems: MenuItemDoc[];
  notify: NotifyFn;
}

const SECTION_LABELS: Array<{
  key: keyof HomepageSectionsToggle;
  label: string;
  desc: string;
}> = [
  { key: 'highlights', label: 'Signature Highlights', desc: '3-card quality & hospitality strip' },
  { key: 'about', label: 'About Our Story', desc: 'Restaurant story and culinary heritage' },
  { key: 'promotions', label: 'Offers & Promotions', desc: 'Live banner for active special offers' },
  { key: 'menu', label: 'Interactive Menu', desc: 'Category tabs and dish showcase' },
  { key: 'gallery', label: 'Photo Gallery', desc: 'Masonry dining & culinary photography' },
  { key: 'testimonials', label: 'Guest Reviews', desc: 'Verified guest stories and ratings' },
  { key: 'location', label: 'Location & Hours', desc: 'Address, schedule, and directions' },
  { key: 'contact', label: 'Contact & Reservations', desc: 'Direct contact details and inquiry form' },
  { key: 'newsletter', label: 'Newsletter Strip', desc: 'Guest updates subscription section' },
];

const COLOR_PRESETS = [
  { label: 'Emerald & Gold', primary: '#1B4332', accent: '#E8B85B' },
  { label: 'Espresso & Champagne', primary: '#6B4028', accent: '#E8B85B' },
  { label: 'Obsidian & Warm Amber', primary: '#171412', accent: '#D99B66' },
  { label: 'Sage & Peach', primary: '#2D6A4F', accent: '#EBB889' },
];

export function AppearanceView({
  restaurant,
  userId,
  menuItems,
  notify,
}: AppearanceViewProps) {
  const defaults = createDefaultThemeSettings();

  const [heroHeading, setHeroHeading] = useState(restaurant.heroHeading || '');
  const [tagline, setTagline] = useState(restaurant.tagline || '');
  const [logoUrl, setLogoUrl] = useState(restaurant.logoUrl || '');
  const [coverImageUrl, setCoverImageUrl] = useState(
    restaurant.coverImageUrl || ''
  );
  const [primaryColor, setPrimaryColor] = useState(
    restaurant.themeSettings?.primaryColor || defaults.primaryColor
  );
  const [accentColor, setAccentColor] = useState(
    restaurant.themeSettings?.accentColor || defaults.accentColor
  );
  const [defaultUiStyle, setDefaultUiStyle] = useState<'classic' | 'cushion'>(
    restaurant.themeSettings?.defaultUiStyle || defaults.defaultUiStyle
  );
  const [sections, setSections] = useState<HomepageSectionsToggle>({
    ...defaults.sections,
    ...(restaurant.themeSettings?.sections || {}),
  });
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>(
    'desktop'
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setHeroHeading(restaurant.heroHeading || '');
    setTagline(restaurant.tagline || '');
    setLogoUrl(restaurant.logoUrl || '');
    setCoverImageUrl(restaurant.coverImageUrl || '');
    setPrimaryColor(
      restaurant.themeSettings?.primaryColor || defaults.primaryColor
    );
    setAccentColor(
      restaurant.themeSettings?.accentColor || defaults.accentColor
    );
    setDefaultUiStyle(
      restaurant.themeSettings?.defaultUiStyle || defaults.defaultUiStyle
    );
    setSections({
      ...defaults.sections,
      ...(restaurant.themeSettings?.sections || {}),
    });
  }, [restaurant]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateRestaurantFields(
        restaurant.id,
        userId,
        {
          heroHeading,
          tagline,
          logoUrl,
          coverImageUrl,
          themeSettings: {
            primaryColor,
            accentColor,
            defaultUiStyle,
            sections,
          },
        },
        {
          action: 'APPEARANCE_UPDATED',
          description: 'Updated website hero copy, theme palette, and homepage section visibility.',
        }
      );
      notify('Website appearance saved', 'success', 'Live homepage updated.');
    } catch {
      notify('Could not save appearance settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeaturedDish = async (item: MenuItemDoc) => {
    try {
      await updateMenuItem({
        restaurantId: restaurant.id,
        userId,
        itemId: item.id,
        patch: { isFeatured: !item.isFeatured },
        logNote: `${!item.isFeatured ? 'Featured' : 'Unfeatured'} "${item.name}" from Website Appearance.`,
      });
      notify(
        !item.isFeatured ? `Featured "${item.name}"` : `Removed "${item.name}" from featured`,
        'success'
      );
    } catch {
      notify('Could not update featured item', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Website Appearance
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Safe visual customization for hero messaging, palette, featured dishes, and sections
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Appearance
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Controls */}
        <div className="xl:col-span-2 space-y-6">
          {/* Hero Messaging & Branding */}
          <div className="liquid-glass rounded-3xl p-6 space-y-4">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Hero Section & Brand Media
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ImageUploader
                restaurantId={restaurant.id}
                folder="branding"
                label="Brand Logo"
                value={logoUrl}
                onChange={(url) => setLogoUrl(url)}
                aspectClass="h-32"
              />
              <ImageUploader
                restaurantId={restaurant.id}
                folder="branding"
                label="Hero Cover Banner"
                value={coverImageUrl}
                onChange={(url) => setCoverImageUrl(url)}
                aspectClass="h-32"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Homepage Heading
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={heroHeading}
                  onChange={(e) => setHeroHeading(e.target.value)}
                  placeholder="Good Food, Great Moments."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Good Food. Great Moments."
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                />
              </div>
            </div>
          </div>

          {/* Theme Colors & Public UI Style */}
          <div className="liquid-glass rounded-3xl p-6 space-y-5">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Theme Palette & Default Style
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setPrimaryColor(preset.primary);
                    setAccentColor(preset.accent);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    primaryColor === preset.primary && accentColor === preset.accent
                      ? 'border-[#1B4332] bg-[#1B4332]/8 dark:border-[#74C69D]'
                      : 'border-neutral-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.accent }}
                    />
                  </div>
                  <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    {preset.label}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'cushion',
                    label: 'Soft Cushion UI',
                    desc: 'Tactile pastel surfaces & gentle scroll motion',
                  },
                  {
                    id: 'classic',
                    label: 'Classic Luxury',
                    desc: 'Warm ivory, deep charcoal & champagne gold',
                  },
                ] as const
              ).map((styleOpt) => (
                <button
                  key={styleOpt.id}
                  type="button"
                  onClick={() => setDefaultUiStyle(styleOpt.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    defaultUiStyle === styleOpt.id
                      ? 'border-[#1B4332] bg-[#1B4332]/8 dark:border-[#74C69D]'
                      : 'border-neutral-200/80 dark:border-white/10 bg-white/50 dark:bg-white/[0.03]'
                  }`}
                >
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    {styleOpt.label}
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {styleOpt.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Section Visibility Toggles */}
          <div className="liquid-glass rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <LayoutTemplate className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Homepage Sections
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SECTION_LABELS.map((item) => (
                <label
                  key={item.key}
                  className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white/60 dark:bg-white/[0.04] border border-neutral-200/70 dark:border-white/10 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-bold text-neutral-900 dark:text-white">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={sections[item.key]}
                    onChange={(e) =>
                      setSections((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#1B4332] mt-0.5"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Featured Menu Items Selector */}
          <div className="liquid-glass rounded-3xl p-6 space-y-3">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Featured Menu Highlights
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Select dishes to carry the Chef&apos;s Signature badge on your public menu.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleFeaturedDish(item)}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    item.isFeatured
                      ? 'border-[#1B4332] bg-[#1B4332]/8 dark:border-[#74C69D]'
                      : 'border-neutral-200/70 dark:border-white/10 bg-white/50 dark:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-neutral-500 tabular-nums">
                      ₹{item.price}
                    </p>
                  </div>
                  <Star
                    className={`w-4 h-4 shrink-0 ${
                      item.isFeatured
                        ? 'text-amber-500 fill-current'
                        : 'text-neutral-300 dark:text-white/20'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Compact Preview */}
        <div className="space-y-4">
          <div className="liquid-glass rounded-3xl p-5 sticky top-24 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white">
                Live Visual Preview
              </h3>
              <div className="inline-flex rounded-xl bg-black/5 dark:bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    previewDevice === 'desktop'
                      ? 'bg-white dark:bg-[#1B4332] shadow-sm text-neutral-900 dark:text-white'
                      : 'text-neutral-500'
                  }`}
                  aria-label="Desktop preview"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-white dark:bg-[#1B4332] shadow-sm text-neutral-900 dark:text-white'
                      : 'text-neutral-500'
                  }`}
                  aria-label="Mobile preview"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              className={`mx-auto rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 transition-all duration-300 ${
                previewDevice === 'mobile' ? 'max-w-[240px]' : 'w-full'
              }`}
              style={{
                backgroundColor:
                  defaultUiStyle === 'cushion' ? '#F7F1EB' : '#FFF8F2',
              }}
            >
              {/* Mini Hero */}
              <div
                className="relative h-36 p-4 flex flex-col justify-end text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {coverImageUrl && (
                  <img
                    src={coverImageUrl}
                    alt="Cover preview"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                )}
                <div className="relative z-10">
                  <p className="text-[10px] uppercase tracking-widest opacity-85">
                    {restaurant.name}
                  </p>
                  <p className="text-sm font-bold leading-snug mt-0.5">
                    {heroHeading || 'Good Food, Great Moments.'}
                  </p>
                  <p className="text-[11px] opacity-90 mt-0.5 line-clamp-1">
                    {tagline || 'Restaurant & Café'}
                  </p>
                </div>
              </div>

              {/* Active sections pill strip */}
              <div className="p-3.5 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Enabled Sections
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTION_LABELS.filter((s) => sections[s.key]).map((s) => (
                    <span
                      key={s.key}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold"
                      style={{
                        backgroundColor: `${accentColor}33`,
                        color: '#2B221D',
                      }}
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

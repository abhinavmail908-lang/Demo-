import { useMemo } from 'react';
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Eye,
  FolderPlus,
  Globe,
  Image as ImageIcon,
  Layers,
  Plus,
  Sparkles,
  Tag,
  Utensils,
  XCircle,
} from 'lucide-react';
import type {
  ActivityLogDoc,
  CategoryDoc,
  GalleryImageDoc,
  MenuItemDoc,
  PromotionDoc,
  RestaurantDoc,
  ReviewDoc,
} from '../../types/database';
import { formatOpeningHoursSummary } from '../../services/restaurantService';
import type { AdminSectionId } from '../types';

interface OverviewViewProps {
  restaurant: RestaurantDoc;
  menuItems: MenuItemDoc[];
  categories: CategoryDoc[];
  gallery: GalleryImageDoc[];
  promotions: PromotionDoc[];
  reviews: ReviewDoc[];
  activityLogs: ActivityLogDoc[];
  onNavigate: (section: AdminSectionId) => void;
  onOpenPublicSite: () => void;
}

function formatTimestamp(iso?: string | null): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Just now';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function OverviewView({
  restaurant,
  menuItems,
  categories,
  gallery,
  promotions,
  reviews,
  activityLogs,
  onNavigate,
  onOpenPublicSite,
}: OverviewViewProps) {
  const stats = useMemo(() => {
    const availableCount = menuItems.filter((i) => i.isAvailable).length;
    const unavailableCount = menuItems.length - availableCount;
    const featuredCount = menuItems.filter((i) => i.isFeatured).length;
    const activePromos = promotions.filter((p) => p.isActive).length;
    const publishedReviews = reviews.filter((r) => r.isPublished).length;
    return {
      totalMenu: menuItems.length,
      availableCount,
      unavailableCount,
      featuredCount,
      totalGallery: gallery.length,
      activePromos,
      publishedReviews,
    };
  }, [menuItems, gallery, promotions, reviews]);

  // Real category distribution derived exclusively from live Supabase tables
  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    menuItems.forEach((item) => {
      counts.set(item.categoryId, (counts.get(item.categoryId) || 0) + 1);
    });
    const rows = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      count: counts.get(cat.id) || 0,
      isActive: cat.isActive,
    }));
    const maxCount = Math.max(1, ...rows.map((r) => r.count));
    return { rows, maxCount };
  }, [categories, menuItems]);

  const recentMenuUpdates = useMemo(() => {
    return [...menuItems]
      .sort(
        (a, b) =>
          (Date.parse(b.updatedAt || '') || 0) -
          (Date.parse(a.updatedAt || '') || 0)
      )
      .slice(0, 5);
  }, [menuItems]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const availabilityPct =
    stats.totalMenu > 0
      ? Math.round((stats.availableCount / stats.totalMenu) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#161B18] dark:text-white">
            Dashboard Overview
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Live Supabase overview for {restaurant.name}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Menu Item
          </button>
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-white dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
            View Public Site
          </button>
        </div>
      </div>

      {/* KPI Metric Strip — 5 Real Supabase Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Total Menu Items
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold tabular-nums tracking-tight text-neutral-900 dark:text-white">
            {stats.totalMenu}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
            {stats.featuredCount} featured · {categories.length} categories
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Available Dishes
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold tabular-nums tracking-tight text-neutral-900 dark:text-white">
            {stats.availableCount}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1.5">
            {availabilityPct}% of catalog active
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Unavailable Items
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/12 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold tabular-nums tracking-tight text-neutral-900 dark:text-white">
            {stats.unavailableCount}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
            Hidden from public menu
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Gallery Images
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/12 text-sky-700 dark:text-sky-400 flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold tabular-nums tracking-tight text-neutral-900 dark:text-white">
            {stats.totalGallery}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5">
            {stats.activePromos} active offer{stats.activePromos === 1 ? '' : 's'}
          </p>
        </div>

        <div className="liquid-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Website Status
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                restaurant.isPublished
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                  : 'bg-neutral-500/15 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                restaurant.isPublished ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <p className="text-xl font-bold text-neutral-900 dark:text-white">
              {restaurant.isPublished ? 'Published' : 'Draft'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('preview')}
            className="text-xs font-medium text-[#1B4332] dark:text-[#74C69D] hover:underline mt-2 inline-flex items-center gap-1 cursor-pointer"
          >
            Manage publishing
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Analytics + Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Category Distribution Chart (Live Supabase Data) */}
        <div className="lg:col-span-2 liquid-glass rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Menu Distribution by Category
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Live breakdown of dishes across your Supabase menu categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
            >
              Manage categories
            </button>
          </div>

          {categoryBreakdown.rows.length === 0 ? (
            <div className="py-10 text-center text-sm text-neutral-500">
              No categories configured yet.
            </div>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.rows.map((row) => {
                const widthPct = Math.max(
                  6,
                  Math.round((row.count / categoryBreakdown.maxCount) * 100)
                );
                return (
                  <div key={row.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                          {row.name}
                        </span>
                        {!row.isActive && (
                          <span className="px-2 py-0.5 rounded-md bg-neutral-200/70 dark:bg-white/10 text-[10px] font-medium text-neutral-500">
                            Hidden
                          </span>
                        )}
                      </div>
                      <span className="font-semibold tabular-nums text-neutral-600 dark:text-neutral-300">
                        {row.count} {row.count === 1 ? 'dish' : 'dishes'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-neutral-200/70 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1B4332] to-[#40916C] transition-all duration-500"
                        style={{ width: `${row.count === 0 ? 0 : widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Availability Bar Summary */}
          <div className="mt-6 pt-5 border-t border-neutral-200/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1B4332] dark:bg-[#52B788]" />
                Available: <strong className="tabular-nums">{stats.availableCount}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                Unavailable: <strong className="tabular-nums">{stats.unavailableCount}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-neutral-600 dark:text-neutral-300">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Reviews Live: <strong className="tabular-nums">{stats.publishedReviews}</strong>
              </span>
            </div>
            <span className="text-neutral-400">
              {formatOpeningHoursSummary(restaurant.openingHours)}
            </span>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="liquid-glass rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white mb-1">
              Quick Actions
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
              Jump directly to common daily restaurant updates
            </p>

            <div className="grid grid-cols-1 gap-2.5">
              {[
                {
                  id: 'menu' as AdminSectionId,
                  label: 'Update Menu & Prices',
                  desc: 'Add dishes or toggle availability',
                  icon: Utensils,
                },
                {
                  id: 'gallery' as AdminSectionId,
                  label: 'Upload Gallery Photos',
                  desc: 'Manage ambience & cover photo',
                  icon: ImageIcon,
                },
                {
                  id: 'promotions' as AdminSectionId,
                  label: 'Create Special Offer',
                  desc: `${stats.activePromos} promotion(s) live`,
                  icon: Tag,
                },
                {
                  id: 'hours' as AdminSectionId,
                  label: 'Edit Opening Hours',
                  desc: 'Adjust daily schedule',
                  icon: Clock,
                },
                {
                  id: 'appearance' as AdminSectionId,
                  label: 'Customize Appearance',
                  desc: 'Toggle sections & hero text',
                  icon: Sparkles,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => onNavigate(action.id)}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/60 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-neutral-200/70 dark:border-white/10 text-left transition-all cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                        {action.label}
                      </p>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                        {action.desc}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-[#1B4332] dark:group-hover:text-[#74C69D] transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Menu Changes & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Menu Items */}
        <div className="liquid-glass rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Recent Menu Changes
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="text-xs font-semibold text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>

          {recentMenuUpdates.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-neutral-500 mb-3">
                No menu items added yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B4332] text-white text-xs font-semibold cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Add your first dish
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200/70 dark:divide-white/10">
              {recentMenuUpdates.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Utensils className="w-4 h-4 text-neutral-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                        {categoryNameMap.get(item.categoryId) || 'Uncategorized'} · ₹
                        {item.price}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${
                      item.isAvailable
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {item.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity Log */}
        <div className="liquid-glass rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
              <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                Recent Activity
              </h3>
            </div>
            <span className="text-xs text-neutral-400">
              {activityLogs.length} recent events
            </span>
          </div>

          {activityLogs.length === 0 ? (
            <div className="py-8 text-center text-sm text-neutral-500">
              Changes made in the admin panel will be logged here automatically.
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[290px] overflow-y-auto pr-1">
              {activityLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#2D6A4F] dark:bg-[#74C69D] mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 leading-relaxed">
                      {log.description}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {log.action.replace(/_/g, ' ')} · {formatTimestamp(log.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Palette,
  Search,
  Settings,
  Store,
  Sun,
  Tag,
  Utensils,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import { useRestaurantData } from '../context/RestaurantDataContext';
import { DEFAULT_RESTAURANT_ID } from '../lib/supabase';
import {
  ensureRestaurantWorkspace,
  fetchAdminWorkspace,
  subscribeRealtimeTables,
} from '../services/restaurantService';
import type {
  ActivityLogDoc,
  AdminProfileDoc,
  CategoryDoc,
  GalleryImageDoc,
  MenuItemDoc,
  PromotionDoc,
  RestaurantDoc,
  ReviewDoc,
} from '../types/database';
import type { AdminSectionId, AdminToast, NotifyFn, ToastTone } from './types';
import { AdminLogin } from './components/AdminLogin';
import { OverviewView } from './views/OverviewView';
import { MenuManagementView } from './views/MenuManagementView';
import { CategoriesView } from './views/CategoriesView';
import { GalleryView } from './views/GalleryView';
import { RestaurantInfoView } from './views/RestaurantInfoView';
import { OpeningHoursView } from './views/OpeningHoursView';
import { PromotionsView } from './views/PromotionsView';
import { ReviewsView } from './views/ReviewsView';
import { AppearanceView } from './views/AppearanceView';
import { PreviewPublishView } from './views/PreviewPublishView';
import { SettingsView } from './views/SettingsView';

interface AdminAppProps {
  onBackToSite: () => void;
}

const NAV_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'menu', label: 'Menu Management', icon: Utensils },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'info', label: 'Restaurant Info', icon: Store },
  { id: 'hours', label: 'Opening Hours', icon: Clock },
  { id: 'promotions', label: 'Offers & Promos', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'appearance', label: 'Website Appearance', icon: Palette },
  { id: 'preview', label: 'Website Preview', icon: Eye },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const THEME_STORAGE_KEY = 'demo-resto-admin-dark';

const ADMIN_REALTIME_TABLES = [
  'restaurants',
  'opening_hours',
  'categories',
  'menu_items',
  'gallery',
  'promotions',
  'reviews',
  'activity_logs',
  'profiles',
];

export function AdminApp({ onBackToSite }: AdminAppProps) {
  const {
    user,
    authReady,
    isAuthorizedOwner,
    ownerRole,
    sendResetEmail,
    logoutOwner,
  } = useRestaurantData();

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<AdminToast[]>([]);

  // Live Supabase PostgreSQL Admin Workspace State
  const [initializing, setInitializing] = useState(false);
  const [restaurant, setRestaurant] = useState<RestaurantDoc | null>(null);
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemDoc[]>([]);
  const [gallery, setGallery] = useState<GalleryImageDoc[]>([]);
  const [promotions, setPromotions] = useState<PromotionDoc[]>([]);
  const [reviews, setReviews] = useState<ReviewDoc[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogDoc[]>([]);
  const [authorizedAdmins, setAuthorizedAdmins] = useState<AdminProfileDoc[]>([]);

  const notify: NotifyFn = useCallback(
    (title: string, tone: ToastTone = 'info', description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const toggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const refreshWorkspace = useCallback(async () => {
    try {
      const snapshot = await fetchAdminWorkspace(DEFAULT_RESTAURANT_ID);
      if (snapshot.restaurant) {
        setRestaurant(snapshot.restaurant);
      }
      setCategories(snapshot.categories);
      setMenuItems(snapshot.menuItems);
      setGallery(snapshot.gallery);
      setPromotions(snapshot.promotions);
      setReviews(snapshot.reviews);
      setActivityLogs(snapshot.activityLogs);
      setAuthorizedAdmins(snapshot.profiles);
    } catch (err) {
      console.warn('Admin workspace refresh warning:', err);
    }
  }, []);

  // Ensure Supabase workspace exists on first authorized login, then load all tables
  useEffect(() => {
    if (!authReady || !user || !isAuthorizedOwner) return;
    let active = true;
    setInitializing(true);

    ensureRestaurantWorkspace(user, DEFAULT_RESTAURANT_ID)
      .then(async (docData) => {
        if (!active) return;
        setRestaurant(docData);
        await refreshWorkspace();
      })
      .catch((err) => {
        if (active) {
          notify(
            'Workspace initialization error',
            'error',
            err instanceof Error ? err.message : undefined
          );
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, user, isAuthorizedOwner, notify, refreshWorkspace]);

  // Subscribe to Supabase Realtime + local mutation sync events
  useEffect(() => {
    if (!user || !isAuthorizedOwner || !restaurant?.id) return;

    const unsubscribeRealtime = subscribeRealtimeTables(
      'admin-workspace-live',
      ADMIN_REALTIME_TABLES,
      () => {
        void refreshWorkspace();
      }
    );

    const handleLocalRefresh = () => {
      void refreshWorkspace();
    };
    window.addEventListener('demoresto:workspace-refresh', handleLocalRefresh);

    return () => {
      unsubscribeRealtime();
      window.removeEventListener('demoresto:workspace-refresh', handleLocalRefresh);
    };
  }, [user, isAuthorizedOwner, restaurant?.id, refreshWorkspace]);

  const handleLogout = async () => {
    await logoutOwner();
    setRestaurant(null);
    setProfileMenuOpen(false);
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div
        className={`admin-root min-h-screen flex items-center justify-center ${
          isDark ? 'admin-dark' : ''
        }`}
      >
        <div className="liquid-glass rounded-3xl px-8 py-6 flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-[#1B4332] dark:text-[#74C69D]" />
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
            Verifying Supabase session...
          </span>
        </div>
      </div>
    );
  }

  // Protected route gate: unauthenticated or unauthorized users always see AdminLogin
  if (!user || !isAuthorizedOwner) {
    return <AdminLogin onBackToSite={onBackToSite} isDark={isDark} />;
  }

  // Workspace seeding/loading state
  if (initializing || !restaurant) {
    return (
      <div
        className={`admin-root min-h-screen flex items-center justify-center p-6 ${
          isDark ? 'admin-dark' : ''
        }`}
      >
        <div className="liquid-glass rounded-3xl p-8 max-w-sm w-full text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#1B4332] dark:text-[#74C69D] mx-auto" />
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Syncing Restaurant Workspace
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Connecting to Supabase PostgreSQL and loading your live menu, gallery, and restaurant profile...
          </p>
        </div>
      </div>
    );
  }

  const displayName =
    (typeof user.user_metadata?.full_name === 'string' &&
      user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name) ||
    'Restaurant Owner';

  const handleSelectNav = (id: AdminSectionId) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Sidebar Brand */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-200/70 dark:border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <UtensilsCrossed className="w-4 h-4 text-[#D8F3DC]" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">
              {restaurant.name}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#2D6A4F] dark:text-[#74C69D]">
              Admin Panel
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links (11 views + Logout = 12 items) */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#1B4332] text-white shadow-sm shadow-[#1B4332]/25'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#B7E4C7]' : 'text-neutral-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Logout + Public Site link */}
      <div className="p-3 border-t border-neutral-200/70 dark:border-white/10 space-y-1 shrink-0">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
          Open Public Website
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`admin-root min-h-screen flex ${isDark ? 'admin-dark' : ''}`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 liquid-sidebar sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] h-full liquid-sidebar"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Liquid Glass Header */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 liquid-glass border-x-0 border-t-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-700 dark:text-neutral-200 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative hidden sm:block w-64 md:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (e.target.value.trim() && activeSection !== 'menu') {
                    setActiveSection('menu');
                  }
                }}
                placeholder="Quick search menu items..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl text-sm bg-black/[0.04] dark:bg-white/[0.06] border border-transparent focus:border-[#1B4332]/40 focus:bg-white dark:focus:bg-white/10 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleDark}
              aria-label="Toggle dark or light theme"
              className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300 transition-colors cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label="Recent activity notifications"
                className="relative p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-600 dark:text-neutral-300 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {activityLogs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#1B4332] dark:bg-[#74C69D]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 liquid-glass rounded-2xl p-4 shadow-xl z-40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-neutral-900 dark:text-white">
                      Recent Activity
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[11px] text-neutral-400 hover:text-neutral-700 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-64 overflow-y-auto">
                    {activityLogs.length === 0 ? (
                      <p className="text-xs text-neutral-500 py-3 text-center">
                        No activity logged yet.
                      </p>
                    ) : (
                      activityLogs.slice(0, 6).map((log) => (
                        <div
                          key={log.id}
                          className="text-xs pb-2.5 border-b border-neutral-200/60 dark:border-white/10 last:border-0 last:pb-0"
                        >
                          <p className="text-neutral-800 dark:text-neutral-200 font-medium leading-snug">
                            {log.description}
                          </p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            {log.action.replace(/_/g, ' ')}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-[#1B4332] text-white text-xs font-bold flex items-center justify-center uppercase">
                  {(user.email || 'O')[0]}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold text-neutral-900 dark:text-white leading-none">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-neutral-500 capitalize mt-0.5">
                    {ownerRole || 'owner'}
                  </p>
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 liquid-glass rounded-2xl p-2 shadow-xl z-40">
                  <div className="px-3 py-2 border-b border-neutral-200/70 dark:border-white/10">
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                      {user.email}
                    </p>
                    <p className="text-[11px] text-neutral-500 capitalize">
                      Role: {ownerRole || 'owner'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setActiveSection('settings');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10 mt-1 cursor-pointer"
                  >
                    Account & Security Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'overview' && (
                <OverviewView
                  restaurant={restaurant}
                  menuItems={menuItems}
                  categories={categories}
                  gallery={gallery}
                  promotions={promotions}
                  reviews={reviews}
                  activityLogs={activityLogs}
                  onNavigate={setActiveSection}
                  onOpenPublicSite={onBackToSite}
                />
              )}

              {activeSection === 'menu' && (
                <MenuManagementView
                  restaurant={restaurant}
                  userId={user.id}
                  menuItems={menuItems}
                  categories={categories}
                  globalSearch={globalSearch}
                  notify={notify}
                />
              )}

              {activeSection === 'categories' && (
                <CategoriesView
                  restaurant={restaurant}
                  userId={user.id}
                  categories={categories}
                  menuItems={menuItems}
                  notify={notify}
                />
              )}

              {activeSection === 'gallery' && (
                <GalleryView
                  restaurant={restaurant}
                  userId={user.id}
                  gallery={gallery}
                  notify={notify}
                />
              )}

              {activeSection === 'info' && (
                <RestaurantInfoView
                  restaurant={restaurant}
                  userId={user.id}
                  notify={notify}
                />
              )}

              {activeSection === 'hours' && (
                <OpeningHoursView
                  restaurant={restaurant}
                  userId={user.id}
                  notify={notify}
                />
              )}

              {activeSection === 'promotions' && (
                <PromotionsView
                  restaurant={restaurant}
                  userId={user.id}
                  promotions={promotions}
                  notify={notify}
                />
              )}

              {activeSection === 'reviews' && (
                <ReviewsView
                  restaurant={restaurant}
                  userId={user.id}
                  reviews={reviews}
                  notify={notify}
                />
              )}

              {activeSection === 'appearance' && (
                <AppearanceView
                  restaurant={restaurant}
                  userId={user.id}
                  menuItems={menuItems}
                  notify={notify}
                />
              )}

              {activeSection === 'preview' && (
                <PreviewPublishView
                  restaurant={restaurant}
                  userId={user.id}
                  onOpenPublicSite={onBackToSite}
                  notify={notify}
                />
              )}

              {activeSection === 'settings' && (
                <SettingsView
                  user={user}
                  ownerRole={ownerRole}
                  restaurant={restaurant}
                  authorizedAdmins={authorizedAdmins}
                  onSendPasswordReset={sendResetEmail}
                  onRefresh={refreshWorkspace}
                  notify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Liquid Glass Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="pointer-events-auto liquid-glass rounded-2xl p-3.5 shadow-lg flex items-start gap-3"
            >
              {toast.tone === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              {toast.tone === 'error' && (
                <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              )}
              {toast.tone === 'info' && (
                <Info className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D] shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-neutral-900 dark:text-white">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-snug">
                    {toast.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

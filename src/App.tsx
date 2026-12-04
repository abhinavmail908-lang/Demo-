import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { MenuItem } from './config/restaurantConfig';
import { UIStyleProvider, useUIStyle } from './context/UIStyleContext';
import {
  RestaurantDataProvider,
  useRestaurantData,
} from './context/RestaurantDataContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { UIStyleDock } from './components/UIStyleDock';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { Hero } from './components/Hero';
import { Highlights } from './components/Highlights';
import { About } from './components/About';
import { PromotionsSection } from './components/PromotionsSection';
import { MenuSection } from './components/MenuSection';
import { FoodDetailsModal } from './components/FoodDetailsModal';
import { Gallery } from './components/Gallery';
import { Testimonials } from './components/Testimonials';
import { Location } from './components/Location';
import { Contact } from './components/Contact';
import { Newsletter } from './components/Newsletter';
import { Footer } from './components/Footer';
import { OrderOnlineModal } from './components/OrderOnlineModal';
import { AdminApp } from './admin/AdminApp';

function isAdminRouteLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash === '#/admin' ||
    hash.startsWith('#/admin/')
  );
}

function DemoRestoPublicSite({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isCushion
          ? 'bg-[#F7F1EB] text-[#382B25]'
          : 'bg-[#FFF8F2] text-[#171412]'
      }`}
    >
      <ScrollProgressBar />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#E8B85B] focus:text-[#171412] focus:font-semibold focus:text-sm"
      >
        Skip to main content
      </a>

      <Header
        onOpenOrderModal={() => setOrderModalOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <MobileNav
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenOrderModal={() => setOrderModalOpen(true)}
      />

      <main id="main-content" className="flex-1">
        <Hero />
        {publicData.sections.highlights && <Highlights />}
        {publicData.sections.about && <About />}
        {publicData.sections.promotions && <PromotionsSection />}
        {publicData.sections.menu && (
          <MenuSection
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectDish={setSelectedDish}
            onOpenOrderModal={() => setOrderModalOpen(true)}
          />
        )}
        {publicData.sections.gallery && <Gallery />}
        {publicData.sections.testimonials && <Testimonials />}
        {publicData.sections.location && <Location />}
        {publicData.sections.contact && <Contact />}
        {publicData.sections.newsletter && <Newsletter />}
      </main>

      <Footer
        onSelectCategory={setActiveCategory}
        onOpenOrderModal={() => setOrderModalOpen(true)}
        onOpenAdmin={onOpenAdmin}
      />

      <UIStyleDock onOpenAdmin={onOpenAdmin} />

      <FoodDetailsModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onOrderOnline={() => setOrderModalOpen(true)}
      />

      <OrderOnlineModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
      />
    </div>
  );
}

function AppRouter() {
  const [showAdmin, setShowAdmin] = useState<boolean>(isAdminRouteLocation);

  useEffect(() => {
    const syncRoute = () => setShowAdmin(isAdminRouteLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openAdmin = useCallback(() => {
    try {
      window.history.pushState({}, '', '/admin');
    } catch {
      window.location.hash = '#/admin';
    }
    setShowAdmin(true);
    window.scrollTo({ top: 0 });
  }, []);

  const backToPublicSite = useCallback(() => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      window.location.hash = '';
    }
    setShowAdmin(false);
    window.scrollTo({ top: 0 });
  }, []);

  if (showAdmin) {
    return <AdminApp onBackToSite={backToPublicSite} />;
  }

  return <DemoRestoPublicSite onOpenAdmin={openAdmin} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RestaurantDataProvider>
          <UIStyleProvider>
            <AppRouter />
          </UIStyleProvider>
        </RestaurantDataProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

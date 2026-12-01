import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import type { MenuCategory, MenuItem } from './config/restaurantConfig';
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { Hero } from './components/Hero';
import { Highlights } from './components/Highlights';
import { About } from './components/About';
import { MenuSection } from './components/MenuSection';
import { FoodDetailsModal } from './components/FoodDetailsModal';
import { Gallery } from './components/Gallery';
import { Testimonials } from './components/Testimonials';
import { Location } from './components/Location';
import { Contact } from './components/Contact';
import { Newsletter } from './components/Newsletter';
import { Footer } from './components/Footer';
import { OrderOnlineModal } from './components/OrderOnlineModal';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('All');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FFF8F2] text-[#171412]">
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
          <Highlights />
          <About />
          <MenuSection
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectDish={setSelectedDish}
            onOpenOrderModal={() => setOrderModalOpen(true)}
          />
          <Gallery />
          <Testimonials />
          <Location />
          <Contact />
          <Newsletter />
        </main>

        <Footer
          onSelectCategory={setActiveCategory}
          onOpenOrderModal={() => setOrderModalOpen(true)}
        />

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
    </MotionConfig>
  );
}

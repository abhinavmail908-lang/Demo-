import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onOpenOrderModal: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function Header({
  onOpenOrderModal,
  mobileMenuOpen,
  onToggleMobileMenu,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);

      const sectionIds = RESTAURANT_CONFIG.navLinks.map((link) =>
        link.href.replace('#', '')
      );
      const scrollPosition = window.scrollY + 140;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveHref(`#${sectionIds[i]}`);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#171412]/92 backdrop-blur-md border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.28)]'
          : 'bg-[#171412]/35 backdrop-blur-sm border-b border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#home"
          aria-label={`${RESTAURANT_CONFIG.brand.name} — Home`}
          className="rounded-md focus-visible:outline-[#E8B85B]"
        >
          <BrandLogo compact className="lg:hidden" />
          <BrandLogo className="hidden lg:inline-flex" />
        </a>

        {/* Zone 2: Desktop Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#FFF8F2]/85"
        >
          {RESTAURANT_CONFIG.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-active={activeHref === link.href ? 'true' : 'false'}
              className={`nav-link-underline whitespace-nowrap shrink-0 py-1 transition-colors duration-200 ${
                activeHref === link.href
                  ? 'text-[#E8B85B]'
                  : 'hover:text-[#FFF8F2]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (Desktop) + Compact Mobile Controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenOrderModal}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs lg:text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            Order Online
          </button>

          <button
            type="button"
            onClick={onOpenOrderModal}
            className="inline-flex sm:hidden items-center justify-center px-3.5 py-2 text-xs font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#FFF8F2] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

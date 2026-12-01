import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, MapPin, Phone } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOrderModal: () => void;
}

export function MobileNav({
  isOpen,
  onClose,
  onOpenOrderModal,
}: MobileNavProps) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleLinkClick = () => {
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-[#171412]/70 backdrop-blur-sm lg:hidden"
          />

          {/* Slide-down Drawer */}
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-16 inset-x-0 z-35 bg-[#171412] border-b border-white/10 shadow-2xl lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            <div className="px-6 py-6 flex flex-col gap-1">
              {RESTAURANT_CONFIG.navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className="py-3.5 text-base font-medium text-[#FFF8F2]/90 hover:text-[#E8B85B] border-b border-white/8 transition-colors flex items-center justify-between"
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#E8B85B]/60" aria-hidden="true">
                    →
                  </span>
                </a>
              ))}

              <div className="pt-5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrderModal();
                  }}
                  className="w-full py-3.5 px-5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] rounded-lg transition-colors cursor-pointer"
                >
                  Order Online (Demo)
                </button>
              </div>

              {/* Compact Demo Info */}
              <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5 text-xs text-[#FFF8F2]/70">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E8B85B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{RESTAURANT_CONFIG.contact.fullAddress}</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="w-4 h-4 text-[#E8B85B] shrink-0" aria-hidden="true" />
                  <span>{RESTAURANT_CONFIG.contact.phone}</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Clock className="w-4 h-4 text-[#E8B85B] shrink-0" aria-hidden="true" />
                  <span>{RESTAURANT_CONFIG.contact.openingHoursFull}</span>
                </p>
                <p className="pt-2 text-[11px] text-[#F5DDA6]/65">
                  {RESTAURANT_CONFIG.brand.demoDisclaimer}
                </p>
              </div>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

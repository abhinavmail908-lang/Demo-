import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Cloud, MapPin, Phone, Sparkles } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';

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
  const { uiStyle, isCushion, setUIStyle } = useUIStyle();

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
            className={`fixed inset-0 z-30 backdrop-blur-sm lg:hidden ${
              isCushion ? 'bg-[#382B25]/35' : 'bg-[#171412]/70'
            }`}
          />

          {/* Slide-down Drawer */}
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className={`fixed top-16 inset-x-0 z-35 shadow-2xl lg:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto ${
              isCushion
                ? 'bg-[#FDF9F5] border-b border-white rounded-b-[1.75rem]'
                : 'bg-[#171412] border-b border-white/10'
            }`}
          >
            <div className="px-6 py-6 flex flex-col gap-1">
              {RESTAURANT_CONFIG.navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={handleLinkClick}
                  className={`py-3.5 text-base font-medium border-b transition-colors flex items-center justify-between ${
                    isCushion
                      ? 'text-[#382B25] hover:text-[#B36E3B] border-[#382B25]/8'
                      : 'text-[#FFF8F2]/90 hover:text-[#E8B85B] border-white/8'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    className={
                      isCushion
                        ? 'text-xs text-[#B36E3B]/75'
                        : 'text-xs text-[#E8B85B]/60'
                    }
                    aria-hidden="true"
                  >
                    →
                  </span>
                </a>
              ))}

              {/* Mobile UI Style Option */}
              <div className="pt-4">
                <p
                  className={`text-xs font-semibold uppercase tracking-wider mb-2 ${
                    isCushion ? 'text-[#6E5B52]' : 'text-[#F5DDA6]/70'
                  }`}
                >
                  Visual Style
                </p>
                <div
                  className={`grid grid-cols-2 gap-2 p-1.5 ${
                    isCushion
                      ? 'rounded-2xl cushion-well'
                      : 'rounded-xl bg-white/6 border border-white/10'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setUIStyle('classic')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      uiStyle === 'classic'
                        ? 'bg-[#E8B85B] text-[#171412]'
                        : isCushion
                          ? 'text-[#6E5B52]'
                          : 'text-[#FFF8F2]/75'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Classic</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUIStyle('cushion')}
                    className={`py-2.5 px-3 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      uiStyle === 'cushion'
                        ? 'cushion-btn-primary'
                        : 'text-[#FFF8F2]/75'
                    }`}
                  >
                    <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Soft Cushion</span>
                  </button>
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenOrderModal();
                  }}
                  className={`w-full py-3.5 px-5 text-sm font-semibold transition-colors cursor-pointer ${
                    isCushion
                      ? 'rounded-2xl cushion-btn-primary'
                      : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6]'
                  }`}
                >
                  Order Online (Demo)
                </button>
              </div>

              {/* Compact Demo Info */}
              <div
                className={`mt-6 pt-5 border-t space-y-2.5 text-xs ${
                  isCushion
                    ? 'border-[#382B25]/10 text-[#6E5B52]'
                    : 'border-white/10 text-[#FFF8F2]/70'
                }`}
              >
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{RESTAURANT_CONFIG.contact.fullAddress}</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Phone
                    className={`w-4 h-4 shrink-0 ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{RESTAURANT_CONFIG.contact.phone}</span>
                </p>
                <p className="flex items-center gap-2.5 tabular-nums">
                  <Clock
                    className={`w-4 h-4 shrink-0 ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{RESTAURANT_CONFIG.contact.openingHoursFull}</span>
                </p>
                <p
                  className={`pt-2 text-[11px] ${
                    isCushion ? 'text-[#6E5B52]/80' : 'text-[#F5DDA6]/65'
                  }`}
                >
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

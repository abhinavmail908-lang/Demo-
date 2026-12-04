import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Cloud, ShieldCheck, Sparkles } from 'lucide-react';
import { useUIStyle } from '../context/UIStyleContext';

interface UIStyleDockProps {
  onOpenAdmin: () => void;
}

export function UIStyleDock({ onOpenAdmin }: UIStyleDockProps) {
  const { uiStyle, isCushion, setUIStyle } = useUIStyle();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5"
      role="region"
      aria-label="Appearance, admin and scroll controls"
    >
      {/* Compact Owner Admin Panel Launcher */}
      <button
        type="button"
        onClick={onOpenAdmin}
        aria-label="Open Restaurant Admin Panel"
        className={`h-10 px-3 text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
          isCushion
            ? 'rounded-2xl cushion-btn-soft text-[#1B4332]'
            : 'rounded-xl bg-[#171412]/90 hover:bg-[#1B4332] text-[#FFF8F2] border border-white/15 shadow-[0_10px_28px_rgba(0,0,0,0.32)] backdrop-blur-md'
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-[#2D6A4F] sm:text-current" aria-hidden="true" />
        <span className="hidden sm:inline">Admin</span>
      </button>

      {/* Interactive Theme Switcher: Classic vs Soft Cushion */}
      <div
        role="group"
        aria-label="UI Style Switcher"
        className={`relative inline-flex items-center p-1 transition-all duration-300 ${
          isCushion
            ? 'rounded-2xl cushion-card'
            : 'rounded-xl bg-[#171412]/90 backdrop-blur-md border border-white/15 shadow-[0_10px_28px_rgba(0,0,0,0.32)]'
        }`}
      >
        <button
          type="button"
          onClick={() => setUIStyle('classic')}
          aria-pressed={uiStyle === 'classic'}
          className={`relative px-3 py-2 text-xs font-semibold rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
            uiStyle === 'classic'
              ? 'text-[#171412]'
              : isCushion
                ? 'text-[#6E5B52] hover:text-[#382B25]'
                : 'text-[#FFF8F2]/75 hover:text-[#FFF8F2]'
          }`}
        >
          {uiStyle === 'classic' && (
            <motion.span
              layoutId="ui-style-dock-thumb"
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="absolute inset-0 rounded-lg bg-[#E8B85B]"
            />
          )}
          <Sparkles className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
          <span className="relative z-10">Classic</span>
        </button>

        <button
          type="button"
          onClick={() => setUIStyle('cushion')}
          aria-pressed={uiStyle === 'cushion'}
          className={`relative px-3 py-2 text-xs font-semibold rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
            uiStyle === 'cushion'
              ? 'text-[#2E211B]'
              : 'text-[#FFF8F2]/75 hover:text-[#FFF8F2]'
          }`}
        >
          {uiStyle === 'cushion' && (
            <motion.span
              layoutId="ui-style-dock-thumb"
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="absolute inset-0 rounded-xl cushion-btn-primary"
            />
          )}
          <Cloud className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
          <span className="relative z-10">Soft Cushion</span>
        </button>
      </div>

      {/* Tactile Back-to-Top Cushion Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            whileHover={{ y: -2, scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className={`w-10 h-10 flex items-center justify-center cursor-pointer transition-colors ${
              isCushion
                ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                : 'rounded-xl bg-[#171412]/90 hover:bg-[#E8B85B] text-[#E8B85B] hover:text-[#171412] border border-white/15 shadow-lg'
            }`}
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

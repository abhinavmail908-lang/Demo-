import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

export function Hero() {
  const [bgError, setBgError] = useState(false);

  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative min-h-[92vh] lg:min-h-[96vh] flex items-center overflow-hidden bg-[#171412] pt-20"
    >
      {/* 1. Background image fade-in */}
      <motion.div
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 z-0"
      >
        {!bgError ? (
          <img
            src={RESTAURANT_CONFIG.hero.backgroundImage}
            alt={RESTAURANT_CONFIG.hero.backgroundAlt}
            referrerPolicy="no-referrer"
            onError={() => setBgError(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2B1B12] via-[#171412] to-[#0E0C0B]" />
        )}

        {/* Measured multi-stop scrim for crisp WCAG AA+ contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#171412]/90 via-[#171412]/65 to-[#171412]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#171412] via-transparent to-[#171412]/45"
        />
      </motion.div>

      {/* Subtle floating golden decorative corner accent */}
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden lg:block absolute right-12 bottom-24 z-10 pointer-events-none"
      >
        <div className="w-44 h-44 rounded-full border border-[#E8B85B]/20 flex items-center justify-center">
          <div className="w-32 h-32 rounded-full border border-[#F5DDA6]/15 flex flex-col items-center justify-center text-center px-3 bg-[#171412]/35 backdrop-blur-[2px]">
            <span className="font-serif italic text-sm text-[#E8B85B]">
              {RESTAURANT_CONFIG.brand.category}
            </span>
            <span className="mt-1 text-[11px] tracking-wide text-[#FFF8F2]/75 tabular-nums">
              11 AM – 10 PM
            </span>
            <span className="mt-0.5 text-[10px] text-[#F5DDA6]/65">
              Demo Showcase
            </span>
          </div>
        </div>
      </motion.div>

      {/* Left-aligned Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-2xl">
          {/* Uppercase label requested by prompt */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[#E8B85B]"
          >
            {RESTAURANT_CONFIG.hero.kicker}
          </motion.p>

          {/* 2. Main heading with upward reveal & gold italic second line */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-serif font-semibold text-[#FFF8F2] leading-[1.08] tracking-tight"
            style={{ fontSize: 'clamp(2.65rem, 6vw, 4.75rem)' }}
          >
            <span className="block">{RESTAURANT_CONFIG.hero.headlineLine1}</span>
            <span className="block italic font-normal text-[#E8B85B] mt-1">
              {RESTAURANT_CONFIG.hero.headlineLine2}
            </span>
          </motion.h1>

          {/* 3. Description entrance */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-base sm:text-lg text-[#FFF8F2]/85 leading-relaxed max-w-lg tracking-[0.01em]"
          >
            {RESTAURANT_CONFIG.hero.description}
          </motion.p>

          {/* 4. Buttons reveal with slight delay */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#menu"
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 shadow-lg shadow-black/25"
            >
              <span>{RESTAURANT_CONFIG.hero.primaryCta}</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <a
              href="#about"
              className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-medium text-[#FFF8F2] bg-[#FFF8F2]/10 hover:bg-[#FFF8F2]/18 border border-[#FFF8F2]/25 backdrop-blur-sm active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0"
            >
              {RESTAURANT_CONFIG.hero.secondaryCta}
            </a>
          </motion.div>

          {/* Quiet factual metadata line (unboxed, typographic separators) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.66 }}
            className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-[#F5DDA6]/80"
          >
            <span>Civil Lines, Azamgarh</span>
            <span aria-hidden="true" className="text-[#E8B85B]/60">
              ·
            </span>
            <span className="tabular-nums">Daily 11:00 AM – 10:00 PM</span>
            <span aria-hidden="true" className="text-[#E8B85B]/60">
              ·
            </span>
            <span>Fictional Demo Showcase</span>
          </motion.div>
        </div>
      </div>

      {/* Subtle animated scroll indicator */}
      <motion.a
        href="#highlights"
        aria-label="Scroll to restaurant highlights"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.85, duration: 0.5 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-1.5 text-xs text-[#FFF8F2]/65 hover:text-[#E8B85B] transition-colors"
      >
        <span className="tracking-widest uppercase text-[10px]">Scroll</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="w-4 h-4" aria-hidden="true" />
        </motion.span>
      </motion.a>
    </section>
  );
}

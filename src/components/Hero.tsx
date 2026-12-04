import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

export function Hero() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [bgError, setBgError] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  if (isCushion) {
    return (
      <section
        id="home"
        ref={heroRef}
        aria-label="Hero"
        className="relative bg-[#F7F1EB] pt-24 sm:pt-28 pb-10 sm:pb-14 overflow-hidden"
      >
        {/* Soft Ambient Pastel Glow Orbs */}
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 18, 0], y: [0, -14, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-20 -left-24 w-96 h-96 rounded-full bg-[#F5D6B8]/45 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -20, 0], y: [0, 16, 0] }}
          transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-0 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#DCE7DF]/55 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Plush Cushioned Hero Frame */}
          <div className="p-2.5 sm:p-3.5 rounded-[2.25rem] cushion-card">
            <div className="relative min-h-[78vh] lg:min-h-[82vh] rounded-[1.75rem] overflow-hidden flex items-center bg-[#EFE5DC]">
              {/* Scroll-Parallax Restaurant Interior */}
              <motion.div
                style={{ y: bgY, scale: bgScale }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 z-0"
              >
                {!bgError ? (
                  <img
                    src={publicData.heroImage}
                    alt={`${publicData.name} dining atmosphere`}
                    referrerPolicy="no-referrer"
                    onError={() => setBgError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#F3E2D8] via-[#F7F1EB] to-[#DFE9E1]" />
                )}

                {/* Warm Soft Cream Atmospheric Veil for High-Contrast Cocoa Typography */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#FDF9F5]/96 via-[#FAF2EA]/86 to-[#FAF2EA]/25"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#FDF9F5]/90 via-transparent to-[#FDF9F5]/30"
                />
              </motion.div>

              {/* Floating Cushioned Ambience Medallion */}
              <motion.div
                aria-hidden="true"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden lg:block absolute right-10 bottom-12 z-10 pointer-events-none"
              >
                <div className="w-44 h-44 rounded-full p-2.5 cushion-card flex items-center justify-center">
                  <div className="w-full h-full rounded-full cushion-well flex flex-col items-center justify-center text-center px-3">
                    <span className="font-serif italic text-sm font-medium text-[#A46033]">
                      {RESTAURANT_CONFIG.brand.category}
                    </span>
                    <span className="mt-1 text-[11px] font-medium tracking-wide text-[#382B25] tabular-nums">
                      11 AM – 10 PM
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#6E5B52]">
                      Soft Cushion Edition
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Hero Content with Gentle Scroll Lift */}
              <motion.div
                style={{ y: contentY, opacity: contentOpacity }}
                className="relative z-10 w-full px-6 sm:px-10 lg:px-14 py-14 sm:py-20"
              >
                <div className="max-w-2xl">
                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.08 }}
                    className="text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase text-[#A46033]"
                  >
                    {RESTAURANT_CONFIG.hero.kicker}
                  </motion.p>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.18 }}
                    className="mt-4 font-serif font-semibold text-[#382B25] leading-[1.08] tracking-tight"
                    style={{ fontSize: 'clamp(2.55rem, 5.6vw, 4.55rem)' }}
                  >
                    <span className="block">{publicData.heroHeadlineLine1}</span>
                    <span className="block italic font-normal text-[#B36E3B] mt-1">
                      {publicData.heroHeadlineLine2}
                    </span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.28 }}
                    className="mt-6 text-base sm:text-lg text-[#5B4940] leading-relaxed max-w-lg"
                  >
                    {publicData.description}
                  </motion.p>

                  {/* Soft Cushioned Spring Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.38 }}
                    className="mt-9 flex flex-wrap items-center gap-4"
                  >
                    <motion.a
                      href="#menu"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold rounded-2xl cushion-btn-primary whitespace-nowrap shrink-0"
                    >
                      <span>{RESTAURANT_CONFIG.hero.primaryCta}</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.a>

                    <motion.a
                      href="#about"
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold rounded-2xl cushion-btn-soft whitespace-nowrap shrink-0"
                    >
                      {RESTAURANT_CONFIG.hero.secondaryCta}
                    </motion.a>
                  </motion.div>

                  {/* Quiet Unboxed Metadata */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.52 }}
                    className="mt-10 pt-6 border-t border-[#382B25]/12 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-[13px] text-[#6E5B52]"
                  >
                    <span>Civil Lines, Azamgarh</span>
                    <span aria-hidden="true" className="text-[#C78952]">
                      ·
                    </span>
                    <span className="tabular-nums">{publicData.openingHoursSummary}</span>
                    <span aria-hidden="true" className="text-[#C78952]">
                      ·
                    </span>
                    <span>Fictional Demo Showcase</span>
                  </motion.div>
                </div>
              </motion.div>

              {/* Soft Animated Scroll Indicator */}
              <motion.a
                href="#highlights"
                aria-label="Scroll to restaurant highlights"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.75, duration: 0.5 }}
                className="hidden sm:inline-flex absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1.5 text-xs text-[#6E5B52] hover:text-[#382B25] transition-colors"
              >
                <span className="tracking-widest uppercase text-[10px] font-medium">
                  Scroll
                </span>
                <motion.span
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-7 h-7 rounded-full cushion-btn-soft flex items-center justify-center"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </motion.span>
              </motion.a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label="Hero"
      className="relative min-h-[92vh] lg:min-h-[96vh] flex items-center overflow-hidden bg-[#171412] pt-20"
    >
      {/* 1. Background image fade-in with gentle scroll parallax */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 z-0"
      >
        {!bgError ? (
          <img
            src={publicData.heroImage}
            alt={`${publicData.name} dining atmosphere`}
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
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
      >
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[#E8B85B]"
          >
            {RESTAURANT_CONFIG.hero.kicker}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-serif font-semibold text-[#FFF8F2] leading-[1.08] tracking-tight"
            style={{ fontSize: 'clamp(2.65rem, 6vw, 4.75rem)' }}
          >
            <span className="block">{publicData.heroHeadlineLine1}</span>
            <span className="block italic font-normal text-[#E8B85B] mt-1">
              {publicData.heroHeadlineLine2}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-base sm:text-lg text-[#FFF8F2]/85 leading-relaxed max-w-lg tracking-[0.01em]"
          >
            {publicData.description}
          </motion.p>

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
            <span className="tabular-nums">{publicData.openingHoursSummary}</span>
            <span aria-hidden="true" className="text-[#E8B85B]/60">
              ·
            </span>
            <span>Fictional Demo Showcase</span>
          </motion.div>
        </div>
      </motion.div>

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

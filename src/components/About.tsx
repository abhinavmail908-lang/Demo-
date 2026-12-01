import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronUp } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

export function About() {
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#FFF8F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Dining Photography */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col"
          >
            <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(23,20,18,0.12)] bg-[#1D1714] group">
              {!imageError ? (
                <img
                  src={RESTAURANT_CONFIG.about.image}
                  alt={RESTAURANT_CONFIG.about.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#6B4028] to-[#171412]" />
              )}

              {/* Subtle bottom gradient + refined editorial caption */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#171412]/80 via-[#171412]/35 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                <p className="text-xs sm:text-[13px] font-medium text-[#F5DDA6] tracking-wide">
                  {RESTAURANT_CONFIG.about.decorativeCaption}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Story */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
              {RESTAURANT_CONFIG.about.kicker}
            </p>

            <h2
              id="about-heading"
              className="mt-3 font-serif font-semibold text-[#171412] leading-[1.16] tracking-tight"
              style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.85rem)' }}
            >
              {RESTAURANT_CONFIG.about.heading}
            </h2>

            <p className="mt-5 text-base text-[#171412]/78 leading-relaxed">
              {RESTAURANT_CONFIG.about.description}
            </p>

            <p className="mt-4 text-sm sm:text-[15px] text-[#171412]/68 leading-relaxed">
              {RESTAURANT_CONFIG.brand.description}
            </p>

            {/* Expandable Story Content */}
            <AnimatePresence initial={false}>
              {storyExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-5 pt-5 border-t border-[#6B4028]/15 space-y-3 text-sm text-[#171412]/75 leading-relaxed"
                >
                  {RESTAURANT_CONFIG.about.extendedStory.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Feature list with hairline dividers */}
            <div className="mt-8 pt-7 border-t border-[#171412]/10 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {RESTAURANT_CONFIG.about.features.map((feature, index) => (
                <div key={feature.title} className="space-y-1">
                  <span className="text-[11px] font-semibold tracking-wider text-[#6B4028] tabular-nums">
                    0{index + 1}.
                  </span>
                  <h3 className="font-serif text-base font-semibold text-[#171412]">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-[#171412]/65 leading-relaxed">
                    {feature.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Interactive CTA */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setStoryExpanded((prev) => !prev)}
                aria-expanded={storyExpanded}
                className="group inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {storyExpanded ? 'Hide Full Story' : RESTAURANT_CONFIG.about.ctaLabel}
                </span>
                {storyExpanded ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                )}
              </button>

              <a
                href="#gallery"
                className="nav-link-underline text-sm font-medium text-[#6B4028] hover:text-[#171412] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Tour Our Ambience
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

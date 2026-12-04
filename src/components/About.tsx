import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ChevronUp } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

export function About() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className={`py-20 sm:py-24 lg:py-28 transition-colors duration-300 ${
        isCushion ? 'bg-[#F7F1EB]' : 'bg-[#FFF8F2]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Column: Dining Photography with Subtle Scroll Parallax */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
            className="lg:col-span-6 flex flex-col"
          >
            <div
              className={`flex-1 flex flex-col ${
                isCushion ? 'p-3 rounded-[2.25rem] cushion-card' : ''
              }`}
            >
              <div
                className={`relative flex-1 min-h-[320px] sm:min-h-[420px] overflow-hidden bg-[#1D1714] group ${
                  isCushion
                    ? 'rounded-[1.65rem]'
                    : 'rounded-2xl shadow-[0_20px_50px_rgba(23,20,18,0.12)]'
                }`}
              >
                {!imageError ? (
                  <motion.img
                    style={{ y: imageY, scale: 1.08 }}
                    src={RESTAURANT_CONFIG.about.image}
                    alt={RESTAURANT_CONFIG.about.imageAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#6B4028] to-[#171412]" />
                )}

                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t ${
                    isCushion
                      ? 'from-[#382B25]/82 via-[#382B25]/30 to-transparent'
                      : 'from-[#171412]/80 via-[#171412]/35 to-transparent'
                  }`}
                />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4">
                  <p className="text-xs sm:text-[13px] font-medium text-[#FDF6EE] tracking-wide">
                    {RESTAURANT_CONFIG.about.decorativeCaption}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Story */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: 'spring', stiffness: 210, damping: 24, delay: 0.08 }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
              }`}
            >
              {RESTAURANT_CONFIG.about.kicker}
            </p>

            <h2
              id="about-heading"
              className={`mt-3 font-serif font-semibold leading-[1.16] tracking-tight ${
                isCushion ? 'text-[#382B25]' : 'text-[#171412]'
              }`}
              style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.85rem)' }}
            >
              {RESTAURANT_CONFIG.about.heading}
            </h2>

            <p
              className={`mt-5 text-base leading-relaxed ${
                isCushion ? 'text-[#5A483F]' : 'text-[#171412]/78'
              }`}
            >
              {RESTAURANT_CONFIG.about.description}
            </p>

            <p
              className={`mt-4 text-sm sm:text-[15px] leading-relaxed ${
                isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/68'
              }`}
            >
              {publicData.description}
            </p>

            {/* Expandable Story Content */}
            <AnimatePresence initial={false}>
              {storyExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                  className={`mt-5 space-y-3 text-sm leading-relaxed ${
                    isCushion
                      ? 'p-5 rounded-2xl cushion-well text-[#5A483F]'
                      : 'pt-5 border-t border-[#6B4028]/15 text-[#171412]/75'
                  }`}
                >
                  {RESTAURANT_CONFIG.about.extendedStory.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Feature list */}
            <div
              className={`mt-8 grid grid-cols-1 sm:grid-cols-3 ${
                isCushion
                  ? 'gap-3.5'
                  : 'pt-7 border-t border-[#171412]/10 gap-5'
              }`}
            >
              {RESTAURANT_CONFIG.about.features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  whileHover={isCushion ? { y: -3 } : undefined}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  className={
                    isCushion
                      ? 'p-4 rounded-2xl cushion-card space-y-1'
                      : 'space-y-1'
                  }
                >
                  <span
                    className={`text-[11px] font-semibold tracking-wider tabular-nums ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#6B4028]'
                    }`}
                  >
                    0{index + 1}.
                  </span>
                  <h3
                    className={`font-serif text-base font-semibold ${
                      isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/65'
                    }`}
                  >
                    {feature.detail}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Interactive CTA */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                onClick={() => setStoryExpanded((prev) => !prev)}
                aria-expanded={storyExpanded}
                className={`group inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isCushion
                    ? 'rounded-2xl cushion-btn-primary'
                    : 'rounded-lg text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028]'
                }`}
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
              </motion.button>

              <a
                href="#gallery"
                className={`nav-link-underline text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 ${
                  isCushion
                    ? 'text-[#A46033] hover:text-[#382B25]'
                    : 'text-[#6B4028] hover:text-[#171412]'
                }`}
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

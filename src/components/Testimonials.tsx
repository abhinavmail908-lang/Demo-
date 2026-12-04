import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

export function Testimonials() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const testimonials = publicData.testimonials;
  const [activeIndex, setActiveIndex] = useState(0);

  if (testimonials.length === 0) return null;

  const safeIndex = activeIndex % testimonials.length;

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const desktopCount = Math.min(3, testimonials.length);
  const visibleDesktop = Array.from({ length: desktopCount }, (_, offset) =>
    testimonials[(safeIndex + offset) % testimonials.length]
  );

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className={`py-20 sm:py-24 lg:py-28 transition-colors duration-300 ${
        isCushion ? 'bg-[#F7F1EB]' : 'bg-[#FFF8F2]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row + Carousel Controls */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
              }`}
            >
              Guest Impressions · Fictional Demo Reviews
            </p>
            <h2
              id="testimonials-heading"
              className={`mt-3 font-serif font-semibold leading-tight ${
                isCushion ? 'text-[#382B25]' : 'text-[#171412]'
              }`}
              style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
            >
              Warm Words from Our Demo Guests
            </h2>
            <p
              className={`mt-3 text-sm sm:text-base ${
                isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/70'
              }`}
            >
              Sample reviews demonstrating how real customer stories appear on a
              live restaurant website. All names and ratings are fictional.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className={`w-11 h-11 flex items-center justify-center transition-colors cursor-pointer ${
                isCushion
                  ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                  : 'rounded-lg bg-white hover:bg-[#171412] text-[#171412] hover:text-[#E8B85B] border border-[#171412]/12'
              }`}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleNext}
              aria-label="Next testimonial"
              className={`w-11 h-11 flex items-center justify-center transition-colors cursor-pointer ${
                isCushion
                  ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                  : 'rounded-lg bg-white hover:bg-[#171412] text-[#171412] hover:text-[#E8B85B] border border-[#171412]/12'
              }`}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </motion.button>
          </div>
        </motion.div>

        {/* Mobile Single-Card Animated Carousel */}
        <div className="mt-10 md:hidden">
          <AnimatePresence mode="wait">
            <motion.article
              key={testimonials[safeIndex].id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className={
                isCushion
                  ? 'rounded-[1.75rem] cushion-card p-6'
                  : 'bg-white rounded-xl border border-[#171412]/10 p-6 shadow-[0_6px_24px_rgba(23,20,18,0.05)]'
              }
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="flex items-center gap-1"
                  aria-label={`${testimonials[safeIndex].rating} out of 5 demo stars`}
                >
                  {Array.from({ length: testimonials[safeIndex].rating }).map(
                    (_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          isCushion
                            ? 'fill-[#DF9D64] text-[#DF9D64]'
                            : 'fill-[#E8B85B] text-[#E8B85B]'
                        }`}
                        aria-hidden="true"
                      />
                    )
                  )}
                </div>
                <span
                  className={`text-xs font-medium tabular-nums ${
                    isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                  }`}
                >
                  {testimonials[safeIndex].demoLabel}
                </span>
              </div>

              <blockquote
                className={`mt-5 font-serif text-lg leading-relaxed ${
                  isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                }`}
              >
                &ldquo;{testimonials[safeIndex].quote}&rdquo;
              </blockquote>

              <footer
                className={`mt-6 pt-4 border-t ${
                  isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                  }`}
                >
                  {testimonials[safeIndex].author}
                </p>
                <p
                  className={`text-xs mt-0.5 ${
                    isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/58'
                  }`}
                >
                  {testimonials[safeIndex].visitContext}
                </p>
              </footer>
            </motion.article>
          </AnimatePresence>
        </div>

        {/* Desktop 3-Column Animated Carousel Grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-6 mt-12">
          <AnimatePresence mode="popLayout">
            {visibleDesktop.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                className={`p-7 flex flex-col justify-between ${
                  isCushion
                    ? 'rounded-[1.75rem] cushion-card cushion-card-hover'
                    : 'bg-white rounded-xl border border-[#171412]/10 shadow-[0_6px_24px_rgba(23,20,18,0.04)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${item.rating} out of 5 demo stars`}
                    >
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            isCushion
                              ? 'fill-[#DF9D64] text-[#DF9D64]'
                              : 'fill-[#E8B85B] text-[#E8B85B]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote
                      className={`w-5 h-5 ${
                        isCushion ? 'text-[#D99B66]/65' : 'text-[#E8B85B]/55'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <blockquote
                    className={`mt-5 font-serif text-[17px] leading-relaxed ${
                      isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                    }`}
                  >
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <footer
                  className={`mt-7 pt-4 border-t flex items-end justify-between gap-3 ${
                    isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                      }`}
                    >
                      {item.author}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/58'
                      }`}
                    >
                      {item.visitContext}
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0 ${
                      isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                    }`}
                  >
                    {item.demoLabel}
                  </span>
                </footer>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Pagination Dots */}
        <div
          className="mt-8 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Testimonial slides"
        >
          {testimonials.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`View demo review ${idx + 1} by ${item.author}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                idx === activeIndex
                  ? isCushion
                    ? 'w-8 bg-[#D99B66]'
                    : 'w-7 bg-[#171412]'
                  : isCushion
                    ? 'w-2.5 bg-[#382B25]/15 hover:bg-[#D99B66]/60'
                    : 'w-2 bg-[#171412]/20 hover:bg-[#6B4028]/60'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

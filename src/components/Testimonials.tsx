import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

export function Testimonials() {
  const testimonials = RESTAURANT_CONFIG.testimonials;
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  // Show 3 rotating testimonials on desktop starting from activeIndex
  const visibleDesktop = [
    testimonials[activeIndex],
    testimonials[(activeIndex + 1) % testimonials.length],
    testimonials[(activeIndex + 2) % testimonials.length],
  ];

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#FFF8F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row + Carousel Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
              Guest Impressions · Fictional Demo Reviews
            </p>
            <h2
              id="testimonials-heading"
              className="mt-3 font-serif font-semibold text-[#171412] leading-tight"
              style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
            >
              Warm Words from Our Demo Guests
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#171412]/70">
              Sample reviews demonstrating how real customer stories appear on a
              live restaurant website. All names and ratings are fictional.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="w-11 h-11 rounded-lg bg-white hover:bg-[#171412] text-[#171412] hover:text-[#E8B85B] border border-[#171412]/12 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="w-11 h-11 rounded-lg bg-white hover:bg-[#171412] text-[#171412] hover:text-[#E8B85B] border border-[#171412]/12 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Single-Card Animated Carousel */}
        <div className="mt-10 md:hidden">
          <AnimatePresence mode="wait">
            <motion.article
              key={testimonials[activeIndex].id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-xl border border-[#171412]/10 p-6 shadow-[0_6px_24px_rgba(23,20,18,0.05)]"
            >
              <div className="flex items-center justify-between gap-3">
                <div
                  className="flex items-center gap-1"
                  aria-label={`${testimonials[activeIndex].rating} out of 5 demo stars`}
                >
                  {Array.from({ length: testimonials[activeIndex].rating }).map(
                    (_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-[#E8B85B] text-[#E8B85B]"
                        aria-hidden="true"
                      />
                    )
                  )}
                </div>
                <span className="text-xs font-medium text-[#6B4028] tabular-nums">
                  {testimonials[activeIndex].demoLabel}
                </span>
              </div>

              <blockquote className="mt-5 font-serif text-lg text-[#171412] leading-relaxed">
                &ldquo;{testimonials[activeIndex].quote}&rdquo;
              </blockquote>

              <footer className="mt-6 pt-4 border-t border-[#171412]/8">
                <p className="text-sm font-semibold text-[#171412]">
                  {testimonials[activeIndex].author}
                </p>
                <p className="text-xs text-[#171412]/58 mt-0.5">
                  {testimonials[activeIndex].visitContext}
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
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-xl border border-[#171412]/10 p-7 shadow-[0_6px_24px_rgba(23,20,18,0.04)] flex flex-col justify-between"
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
                          className="w-4 h-4 fill-[#E8B85B] text-[#E8B85B]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote
                      className="w-5 h-5 text-[#E8B85B]/55"
                      aria-hidden="true"
                    />
                  </div>

                  <blockquote className="mt-5 font-serif text-[17px] text-[#171412] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <footer className="mt-7 pt-4 border-t border-[#171412]/8 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#171412]">
                      {item.author}
                    </p>
                    <p className="text-xs text-[#171412]/58 mt-0.5">
                      {item.visitContext}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-[#6B4028] tabular-nums whitespace-nowrap shrink-0">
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
              className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                idx === activeIndex
                  ? 'w-7 bg-[#171412]'
                  : 'w-2 bg-[#171412]/20 hover:bg-[#6B4028]/60'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

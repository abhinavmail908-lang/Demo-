import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

export function Gallery() {
  const items = RESTAURANT_CONFIG.galleryItems;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrevious = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
  }, [items.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPrevious();
      if (event.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrevious, showNext]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#171412] text-[#FFF8F2]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E8B85B]">
              Photo Gallery · Visual Atmosphere
            </p>
            <h2
              id="gallery-heading"
              className="mt-3 font-serif font-semibold text-[#FFF8F2] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
            >
              Moments at Demo Resto
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#FFF8F2]/70 max-w-md leading-relaxed">
            Explore our warm dining hall, wood-fired specialties, café bites, and
            desserts. Select any photograph to view it in full screen.
          </p>
        </motion.div>

        {/* Responsive Editorial Grid (2-column mobile, asymmetric 4-column desktop) */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5 auto-rows-[180px] sm:auto-rows-[230px] lg:auto-rows-[255px]">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open ${item.title} in lightbox`}
              className={`group relative rounded-xl overflow-hidden bg-[#231D1A] border border-white/10 text-left cursor-pointer focus-visible:outline-[#E8B85B] ${
                item.spanClass ?? ''
              }`}
            >
              {!failedImages[item.id] ? (
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                  }
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-106"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#6B4028]/50 to-[#171412] flex items-center justify-center p-4">
                  <span className="font-serif text-sm text-[#F5DDA6]">
                    {item.title}
                  </span>
                </div>
              )}

              {/* Subtle Hover Overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#171412]/85 via-[#171412]/25 to-transparent opacity-70 sm:opacity-55 group-hover:opacity-95 transition-opacity duration-300"
              />

              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium text-[#E8B85B] tracking-wide">
                    {item.category}
                  </span>
                  <span className="block font-serif text-sm sm:text-lg font-semibold text-[#FFF8F2] truncate mt-0.5">
                    {item.title}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex w-8 h-8 rounded-lg bg-[#FFF8F2]/12 border border-white/15 items-center justify-center text-[#FFF8F2] opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0"
                >
                  <Expand className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activeItem && activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              touchStartX.current = null;
              if (delta > 48) showPrevious();
              if (delta < -48) showNext();
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`Gallery image: ${activeItem.title}`}
            className="fixed inset-0 z-50 bg-[#0D0B0A]/94 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          >
            {/* Top Bar */}
            <div className="w-full max-w-5xl flex items-center justify-between gap-4 mb-4">
              <span className="text-xs sm:text-sm text-[#F5DDA6]/85 tabular-nums">
                {activeIndex + 1} / {items.length} · {activeItem.category}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close gallery lightbox"
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-[#FFF8F2] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Image Stage + Prev / Next */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl flex items-center justify-center"
            >
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous image"
                className="absolute left-2 sm:-left-14 z-10 w-11 h-11 rounded-lg bg-[#171412]/80 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <motion.figure
                key={activeItem.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="w-full flex flex-col items-center"
              >
                <div className="w-full max-h-[68dvh] rounded-xl overflow-hidden bg-[#1D1714] border border-white/10 shadow-2xl flex items-center justify-center">
                  <img
                    src={activeItem.image}
                    alt={activeItem.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full max-h-[68dvh] object-contain"
                  />
                </div>
                <figcaption className="mt-4 text-center max-w-xl px-4">
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#FFF8F2]">
                    {activeItem.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#FFF8F2]/72">
                    {activeItem.caption}
                  </p>
                </figcaption>
              </motion.figure>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next image"
                className="absolute right-2 sm:-right-14 z-10 w-11 h-11 rounded-lg bg-[#171412]/80 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

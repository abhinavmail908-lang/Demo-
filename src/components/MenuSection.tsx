import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, X } from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type MenuItem,
} from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';
import { MenuCard } from './MenuCard';

interface MenuSectionProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  onSelectDish: (item: MenuItem) => void;
  onOpenOrderModal: () => void;
}

export function MenuSection({
  activeCategory,
  onCategoryChange,
  onSelectDish,
  onOpenOrderModal,
}: MenuSectionProps) {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [fullMenuOpen, setFullMenuOpen] = useState(false);

  const filteredItems =
    activeCategory === 'All'
      ? publicData.menuItems
      : publicData.menuItems.filter(
          (item) => item.category === activeCategory
        );

  useEffect(() => {
    if (!fullMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [fullMenuOpen]);

  const categoriesWithoutAll = publicData.menuCategories.filter(
    (c) => c !== 'All'
  );

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className={`py-20 sm:py-24 lg:py-28 transition-colors duration-300 ${
        isCushion
          ? 'bg-[#F1E8DF]/85'
          : 'bg-[#FAF1E8]/75 border-t border-[#171412]/6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="max-w-2xl mx-auto text-center"
        >
          <p
            className={`text-xs font-semibold tracking-[0.2em] uppercase ${
              isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
            }`}
          >
            Signature Selections · Fictional Demo Menu
          </p>
          <h2
            id="menu-heading"
            className={`mt-3 font-serif font-semibold leading-tight ${
              isCushion ? 'text-[#382B25]' : 'text-[#171412]'
            }`}
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
          >
            A Taste You&apos;ll Love
          </h2>
          <p
            className={`mt-3.5 text-base leading-relaxed ${
              isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/72'
            }`}
          >
            Explore our delicious menu, prepared with care. All dishes and prices
            shown below are fictional demo examples.
          </p>
        </motion.div>

        {/* Interactive Category Filter Controls */}
        <div className="mt-10 flex justify-start sm:justify-center overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="Filter menu by category"
            className={`inline-flex items-center gap-1.5 ${
              isCushion ? 'p-1.5 rounded-[1.35rem] cushion-well' : 'gap-2'
            }`}
          >
            {publicData.menuCategories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(category)}
                  className={`relative px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isCushion
                      ? isActive
                        ? 'text-[#2E211B] font-semibold'
                        : 'text-[#6E5B52] hover:text-[#382B25]'
                      : isActive
                        ? 'rounded-lg bg-[#171412] text-[#E8B85B] shadow-sm'
                        : 'rounded-lg bg-white/80 text-[#171412]/75 hover:bg-white hover:text-[#171412] border border-[#171412]/10'
                  }`}
                >
                  {isCushion && isActive && (
                    <motion.span
                      layoutId="cushion-menu-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-2xl cushion-btn-primary"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Cards Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => (
              <MenuCard
                key={item.id}
                item={item}
                onSelect={onSelectDish}
                index={idx}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredItems.length === 0 && (
          <div
            className={`mt-10 text-center py-12 ${
              isCushion
                ? 'rounded-[1.75rem] cushion-card'
                : 'bg-white rounded-xl border border-[#171412]/10'
            }`}
          >
            <p className={isCushion ? 'text-sm text-[#6E5B52]' : 'text-sm text-[#171412]/70'}>
              No demo dishes found in this category.
            </p>
            <button
              type="button"
              onClick={() => onCategoryChange('All')}
              className="mt-3 text-sm font-semibold text-[#6B4028] underline underline-offset-4 cursor-pointer"
            >
              Show all categories
            </button>
          </div>
        )}

        {/* Bottom CTA Row */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            onClick={() => setFullMenuOpen(true)}
            className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              isCushion
                ? 'rounded-2xl cushion-btn-primary'
                : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] shadow-sm'
            }`}
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>View Full Menu</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            onClick={onOpenOrderModal}
            className={`inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
              isCushion
                ? 'rounded-2xl cushion-btn-soft'
                : 'rounded-lg text-[#171412] bg-white hover:bg-[#FFF8F2] border border-[#171412]/15'
            }`}
          >
            Order Online (Demo)
          </motion.button>
        </div>
      </div>

      {/* Full Menu Tasting Card Modal */}
      <AnimatePresence>
        {fullMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFullMenuOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="full-menu-sheet-title"
            className={`fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 ${
              isCushion ? 'bg-[#382B25]/45' : 'bg-[#171412]/75'
            }`}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-3xl max-h-[88vh] overflow-y-auto p-6 sm:p-9 ${
                isCushion
                  ? 'rounded-[2rem] cushion-card'
                  : 'bg-[#FFF8F2] rounded-2xl border border-[#E8B85B]/35 shadow-2xl'
              }`}
            >
              <div
                className={`flex items-start justify-between gap-4 pb-6 border-b ${
                  isCushion ? 'border-[#382B25]/10' : 'border-[#171412]/12'
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                      isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                    }`}
                  >
                    {publicData.name} · Complete Demo Menu
                  </p>
                  <h3
                    id="full-menu-sheet-title"
                    className={`mt-1.5 font-serif text-2xl sm:text-3xl font-semibold ${
                      isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                    }`}
                  >
                    Kitchen &amp; Café Selections
                  </h3>
                  <p
                    className={`mt-1 text-xs ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/60'
                    }`}
                  >
                    All menu items, ingredients, and prices are fictional demo
                    content. Select any dish to inspect full details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFullMenuOpen(false)}
                  aria-label="Close full menu"
                  className={`w-10 h-10 flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                    isCushion
                      ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                      : 'rounded-lg bg-[#171412]/5 hover:bg-[#171412]/12 text-[#171412]'
                  }`}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-7 space-y-8">
                {categoriesWithoutAll.map((category) => {
                  const items = publicData.menuItems.filter(
                    (i) => i.category === category
                  );
                  if (items.length === 0) return null;

                  return (
                    <div key={category}>
                      <h4
                        className={`font-serif text-lg font-semibold pb-2 border-b ${
                          isCushion
                            ? 'text-[#A46033] border-[#382B25]/10'
                            : 'text-[#6B4028] border-[#6B4028]/15'
                        }`}
                      >
                        {category}
                      </h4>
                      <ul
                        className={`mt-3 divide-y ${
                          isCushion ? 'divide-[#382B25]/8' : 'divide-[#171412]/8'
                        }`}
                      >
                        {items.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setFullMenuOpen(false);
                                onSelectDish(item);
                              }}
                              className={`w-full py-3.5 text-left flex items-start justify-between gap-4 -mx-2 px-3 transition-colors cursor-pointer ${
                                isCushion
                                  ? 'hover:bg-[#EFE5DC]/65 rounded-2xl'
                                  : 'hover:bg-[#171412]/[0.03] rounded-lg'
                              }`}
                            >
                              <div className="min-w-0">
                                <span
                                  className={`font-serif text-base font-semibold block ${
                                    isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                                  }`}
                                >
                                  {item.name}
                                </span>
                                <span
                                  className={`text-xs sm:text-sm mt-0.5 block ${
                                    isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/68'
                                  }`}
                                >
                                  {item.shortDescription}
                                </span>
                              </div>
                              <span
                                className={`font-semibold text-sm sm:text-base tabular-nums whitespace-nowrap shrink-0 ${
                                  isCushion ? 'text-[#A46033]' : 'text-[#171412]'
                                }`}
                              >
                                {item.priceFormatted}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div
                className={`mt-8 pt-5 border-t flex flex-wrap items-center justify-between gap-4 ${
                  isCushion ? 'border-[#382B25]/10' : 'border-[#171412]/12'
                }`}
              >
                <p
                  className={`text-xs ${
                    isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/60'
                  }`}
                >
                  {RESTAURANT_CONFIG.brand.demoDisclaimer}
                </p>
                <button
                  type="button"
                  onClick={() => setFullMenuOpen(false)}
                  className={`px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    isCushion
                      ? 'rounded-2xl cushion-btn-primary'
                      : 'rounded-lg text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028]'
                  }`}
                >
                  Close Menu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

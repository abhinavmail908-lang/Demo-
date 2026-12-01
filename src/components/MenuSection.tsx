import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, X } from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type MenuCategory,
  type MenuItem,
} from '../config/restaurantConfig';
import { MenuCard } from './MenuCard';

interface MenuSectionProps {
  activeCategory: MenuCategory;
  onCategoryChange: (category: MenuCategory) => void;
  onSelectDish: (item: MenuItem) => void;
  onOpenOrderModal: () => void;
}

export function MenuSection({
  activeCategory,
  onCategoryChange,
  onSelectDish,
  onOpenOrderModal,
}: MenuSectionProps) {
  const [fullMenuOpen, setFullMenuOpen] = useState(false);

  const filteredItems =
    activeCategory === 'All'
      ? RESTAURANT_CONFIG.menuItems
      : RESTAURANT_CONFIG.menuItems.filter(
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

  const categoriesWithoutAll = RESTAURANT_CONFIG.menuCategories.filter(
    (c): c is Exclude<MenuCategory, 'All'> => c !== 'All'
  );

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#FAF1E8]/75 border-t border-[#171412]/6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mx-auto text-center"
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
            Signature Selections · Fictional Demo Menu
          </p>
          <h2
            id="menu-heading"
            className="mt-3 font-serif font-semibold text-[#171412] leading-tight"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
          >
            A Taste You&apos;ll Love
          </h2>
          <p className="mt-3.5 text-base text-[#171412]/72 leading-relaxed">
            Explore our delicious menu, prepared with care. All dishes and prices
            shown below are fictional demo examples.
          </p>
        </motion.div>

        {/* Interactive Category Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter menu by category"
          className="mt-10 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {RESTAURANT_CONFIG.menuCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#171412] text-[#E8B85B] shadow-sm'
                    : 'bg-white/80 text-[#171412]/75 hover:bg-white hover:text-[#171412] border border-[#171412]/10'
                }`}
              >
                {category}
              </button>
            );
          })}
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
          <div className="mt-10 text-center py-12 bg-white rounded-xl border border-[#171412]/10">
            <p className="text-sm text-[#171412]/70">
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
          <button
            type="button"
            onClick={() => setFullMenuOpen(true)}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>View Full Menu</span>
          </button>

          <button
            type="button"
            onClick={onOpenOrderModal}
            className="inline-flex items-center justify-center px-7 py-3.5 text-sm font-semibold text-[#171412] bg-white hover:bg-[#FFF8F2] border border-[#171412]/15 active:scale-[0.98] rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order Online (Demo)
          </button>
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
            className="fixed inset-0 z-50 bg-[#171412]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#FFF8F2] rounded-2xl border border-[#E8B85B]/35 shadow-2xl p-6 sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#171412]/12">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
                    {RESTAURANT_CONFIG.brand.name} · Complete Demo Menu
                  </p>
                  <h3
                    id="full-menu-sheet-title"
                    className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#171412]"
                  >
                    Kitchen &amp; Café Selections
                  </h3>
                  <p className="mt-1 text-xs text-[#171412]/60">
                    All menu items, ingredients, and prices are fictional demo
                    content. Select any dish to inspect full details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFullMenuOpen(false)}
                  aria-label="Close full menu"
                  className="w-10 h-10 rounded-lg bg-[#171412]/5 hover:bg-[#171412]/12 flex items-center justify-center text-[#171412] transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-7 space-y-8">
                {categoriesWithoutAll.map((category) => {
                  const items = RESTAURANT_CONFIG.menuItems.filter(
                    (i) => i.category === category
                  );
                  if (items.length === 0) return null;

                  return (
                    <div key={category}>
                      <h4 className="font-serif text-lg font-semibold text-[#6B4028] pb-2 border-b border-[#6B4028]/15">
                        {category}
                      </h4>
                      <ul className="mt-3 divide-y divide-[#171412]/8">
                        {items.map((item) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setFullMenuOpen(false);
                                onSelectDish(item);
                              }}
                              className="w-full py-3.5 text-left flex items-start justify-between gap-4 hover:bg-[#171412]/[0.03] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <span className="font-serif text-base font-semibold text-[#171412] block">
                                  {item.name}
                                </span>
                                <span className="text-xs sm:text-sm text-[#171412]/68 mt-0.5 block">
                                  {item.shortDescription}
                                </span>
                              </div>
                              <span className="font-semibold text-sm sm:text-base text-[#171412] tabular-nums whitespace-nowrap shrink-0">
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

              <div className="mt-8 pt-5 border-t border-[#171412]/12 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#171412]/60">
                  {RESTAURANT_CONFIG.brand.demoDisclaimer}
                </p>
                <button
                  type="button"
                  onClick={() => setFullMenuOpen(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028] rounded-lg transition-colors cursor-pointer"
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

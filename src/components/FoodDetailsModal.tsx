import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, ShoppingBag, X } from 'lucide-react';
import type { MenuItem } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { DishVisual } from './DishVisual';

interface FoodDetailsModalProps {
  dish: MenuItem | null;
  onClose: () => void;
  onOrderOnline: () => void;
}

export function FoodDetailsModal({
  dish,
  onClose,
  onOrderOnline,
}: FoodDetailsModalProps) {
  const { isCushion } = useUIStyle();

  useEffect(() => {
    if (!dish) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dish, onClose]);

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
          className={`fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 ${
            isCushion ? 'bg-[#382B25]/45' : 'bg-[#171412]/78'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onClick={(event) => event.stopPropagation()}
            className={`relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto ${
              isCushion
                ? 'p-3 sm:p-4 rounded-[2.25rem] cushion-card'
                : 'bg-[#FFF8F2] rounded-2xl border border-[#E8B85B]/35 shadow-2xl'
            }`}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close food details"
              className={`absolute top-5 right-5 z-20 w-10 h-10 backdrop-blur-sm flex items-center justify-center transition-colors cursor-pointer ${
                isCushion
                  ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                  : 'rounded-lg bg-[#171412]/75 hover:bg-[#171412] text-[#FFF8F2]'
              }`}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Large Food Image / Editorial Plate */}
            <div
              className={`aspect-[16/10] w-full overflow-hidden bg-[#1D1714] ${
                isCushion ? 'rounded-[1.6rem]' : ''
              }`}
            >
              <DishVisual
                name={dish.name}
                category={dish.category}
                image={dish.image}
                illustrationId={dish.illustrationId}
                priority
              />
            </div>

            {/* Dish Information */}
            <div className={isCushion ? 'px-3 sm:px-5 pt-6 pb-3' : 'p-6 sm:p-8'}>
              {/* Unboxed Metadata Line */}
              <div
                className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium ${
                  isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                }`}
              >
                <span>{dish.category}</span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span>{dish.dietary}</span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {dish.prepTime}
                </span>
              </div>

              {/* Title + Tabular Price */}
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
                <h3
                  id="dish-modal-title"
                  className={`font-serif text-2xl sm:text-3xl font-semibold ${
                    isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                  }`}
                >
                  {dish.name}
                </h3>
                <span
                  className={`font-serif text-2xl font-semibold tabular-nums ${
                    isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                  }`}
                >
                  {dish.priceFormatted}
                </span>
              </div>

              <p
                className={`mt-4 text-sm sm:text-base leading-relaxed ${
                  isCushion ? 'text-[#5A483F]' : 'text-[#171412]/78'
                }`}
              >
                {dish.fullDescription}
              </p>

              {/* Ingredients List */}
              <div
                className={`mt-6 ${
                  isCushion
                    ? 'p-4 rounded-2xl cushion-well'
                    : 'pt-5 border-t border-[#171412]/10'
                }`}
              >
                <h4
                  className={`font-sans text-xs font-semibold uppercase tracking-[0.16em] ${
                    isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                  }`}
                >
                  Key Ingredients
                </h4>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    isCushion ? 'text-[#4C3C35]' : 'text-[#171412]/75'
                  }`}
                >
                  {dish.ingredients.join(' · ')}
                </p>
                <p
                  className={`mt-2 text-xs ${
                    isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/55'
                  }`}
                >
                  {dish.servingNote}
                </p>
              </div>

              {/* Actions */}
              <div
                className={`mt-7 pt-5 border-t flex flex-wrap items-center justify-between gap-3 ${
                  isCushion ? 'border-[#382B25]/10' : 'border-[#171412]/10'
                }`}
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -1, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    onClose();
                    onOrderOnline();
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCushion
                      ? 'rounded-2xl cushion-btn-primary'
                      : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Order Online (Demo)</span>
                </motion.button>

                <button
                  type="button"
                  onClick={onClose}
                  className={`px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCushion
                      ? 'rounded-2xl cushion-btn-soft'
                      : 'rounded-lg text-[#171412]/80 hover:text-[#171412] hover:bg-[#171412]/6'
                  }`}
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

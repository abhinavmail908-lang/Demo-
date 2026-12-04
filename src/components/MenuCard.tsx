import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { MenuItem } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { DishVisual } from './DishVisual';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  index: number;
}

export function MenuCard({ item, onSelect, index }: MenuCardProps) {
  const { isCushion } = useUIStyle();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        type: 'spring',
        stiffness: 240,
        damping: 24,
        delay: Math.min(index * 0.04, 0.2),
      }}
      className={
        isCushion
          ? 'group p-2.5 rounded-[1.75rem] cushion-card cushion-card-hover flex flex-col'
          : 'group bg-white rounded-xl overflow-hidden border border-[#171412]/8 hover:border-[#E8B85B]/60 shadow-[0_4px_20px_rgba(23,20,18,0.04)] hover:shadow-[0_14px_34px_rgba(23,20,18,0.10)] hover:-translate-y-1 transition-all duration-300 flex flex-col'
      }
    >
      {/* 4:3 Uniform Food Image / Editorial Plate */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`View details for ${item.name}`}
        className={`relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E8B85B] ${
          isCushion ? 'rounded-[1.25rem]' : ''
        }`}
      >
        <DishVisual
          name={item.name}
          category={item.category}
          image={item.image}
          illustrationId={item.illustrationId}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#171412]/28 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      </button>

      {/* Card Content */}
      <div
        className={`flex flex-col flex-1 ${
          isCushion ? 'px-3 pt-4 pb-2.5' : 'p-5 sm:p-6'
        }`}
      >
        {/* Clean Unboxed Metadata */}
        <div
          className={`flex items-center justify-between gap-2 text-xs ${
            isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
          }`}
        >
          <span className="font-medium tracking-wide">{item.category}</span>
          <span className={isCushion ? 'text-[#6E5B52]/70' : 'text-[#171412]/45'}>
            Demo Item
          </span>
        </div>

        {/* Dish Title & Tabular Price */}
        <div className="mt-2.5 flex items-baseline justify-between gap-3">
          <h3
            className={`font-serif text-lg sm:text-[19px] font-semibold leading-snug transition-colors ${
              isCushion
                ? 'text-[#382B25] group-hover:text-[#A46033]'
                : 'text-[#171412] group-hover:text-[#6B4028]'
            }`}
          >
            {item.name}
          </h3>
          <span
            className={`font-semibold text-base sm:text-[17px] tabular-nums whitespace-nowrap shrink-0 ${
              isCushion ? 'text-[#A46033]' : 'text-[#171412]'
            }`}
          >
            {item.priceFormatted}
          </span>
        </div>

        {/* Short Description */}
        <p
          className={`mt-2.5 text-sm leading-relaxed line-clamp-2 flex-1 ${
            isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/68'
          }`}
        >
          {item.shortDescription}
        </p>

        {/* Bottom Action Bar */}
        <div
          className={`mt-5 pt-4 border-t flex items-center justify-between gap-3 ${
            isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
          }`}
        >
          <span
            className={`text-xs tabular-nums ${
              isCushion ? 'text-[#6E5B52]/80' : 'text-[#171412]/50'
            }`}
          >
            {item.prepTime}
          </span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(item)}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCushion
                ? 'px-3.5 py-1.5 rounded-xl cushion-btn-soft text-xs text-[#382B25]'
                : 'py-1 text-[#6B4028] group-hover:text-[#171412]'
            }`}
          >
            <span className={isCushion ? '' : 'nav-link-underline'}>
              View Details
            </span>
            <ArrowUpRight
              className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
              }`}
              aria-hidden="true"
            />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { MenuItem } from '../config/restaurantConfig';
import { DishVisual } from './DishVisual';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  index: number;
}

export function MenuCard({ item, onSelect, index }: MenuCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.04, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group bg-white rounded-xl overflow-hidden border border-[#171412]/8 hover:border-[#E8B85B]/60 shadow-[0_4px_20px_rgba(23,20,18,0.04)] hover:shadow-[0_14px_34px_rgba(23,20,18,0.10)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      {/* 4:3 Uniform Food Image / Editorial Plate */}
      <button
        type="button"
        onClick={() => onSelect(item)}
        aria-label={`View details for ${item.name}`}
        className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E8B85B]"
      >
        <DishVisual
          name={item.name}
          category={item.category}
          image={item.image}
          illustrationId={item.illustrationId}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#171412]/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      </button>

      {/* Card Content */}
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B4028]">
          <span className="font-medium tracking-wide">{item.category}</span>
          <span className="text-[#171412]/45">Demo Item</span>
        </div>

        {/* Dish Title & Tabular Price */}
        <div className="mt-2.5 flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-lg sm:text-[19px] font-semibold text-[#171412] leading-snug group-hover:text-[#6B4028] transition-colors">
            {item.name}
          </h3>
          <span className="font-semibold text-base sm:text-[17px] text-[#171412] tabular-nums whitespace-nowrap shrink-0">
            {item.priceFormatted}
          </span>
        </div>

        {/* Short Description */}
        <p className="mt-2.5 text-sm text-[#171412]/68 leading-relaxed line-clamp-2 flex-1">
          {item.shortDescription}
        </p>

        {/* Bottom Action Bar */}
        <div className="mt-5 pt-4 border-t border-[#171412]/8 flex items-center justify-between gap-3">
          <span className="text-xs text-[#171412]/50 tabular-nums">
            {item.prepTime}
          </span>
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4028] group-hover:text-[#171412] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            <span className="nav-link-underline">View Details</span>
            <ArrowUpRight
              className="w-4 h-4 text-[#E8B85B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

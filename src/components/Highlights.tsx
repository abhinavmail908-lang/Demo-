import { motion } from 'motion/react';
import { ChefHat, Leaf, Sparkles, Users } from 'lucide-react';
import { RESTAURANT_CONFIG, type HighlightItem } from '../config/restaurantConfig';

function HighlightIcon({ icon }: { icon: HighlightItem['icon'] }) {
  const cls =
    'w-5 h-5 text-[#E8B85B] transition-transform duration-200 group-hover:scale-110';
  switch (icon) {
    case 'leaf':
      return <Leaf className={cls} aria-hidden="true" />;
    case 'chef':
      return <ChefHat className={cls} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} aria-hidden="true" />;
  }
}

export function Highlights() {
  return (
    <section
      id="highlights"
      aria-label="Restaurant highlights"
      className="bg-[#1C1815] border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {RESTAURANT_CONFIG.highlights.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group py-6 sm:py-7 px-3 sm:px-6 flex items-center gap-3.5 sm:gap-4 transition-colors duration-200 hover:bg-white/[0.03]"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#E8B85B]/10 border border-[#E8B85B]/25 flex items-center justify-center shrink-0">
                <HighlightIcon icon={item.icon} />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-sm sm:text-base font-semibold text-[#FFF8F2] leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs text-[#F5DDA6]/70 mt-0.5 leading-snug">
                  {item.subtitle}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

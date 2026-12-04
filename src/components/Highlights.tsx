import { motion } from 'motion/react';
import { ChefHat, Leaf, Sparkles, Users } from 'lucide-react';
import { RESTAURANT_CONFIG, type HighlightItem } from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';

function HighlightIcon({
  icon,
  isCushion,
}: {
  icon: HighlightItem['icon'];
  isCushion: boolean;
}) {
  const cls = `w-5 h-5 transition-transform duration-200 group-hover:scale-110 ${
    isCushion ? '' : 'text-[#E8B85B]'
  }`;
  switch (icon) {
    case 'leaf':
      return <Leaf className={`${cls} ${isCushion ? 'text-[#4B6E53]' : ''}`} aria-hidden="true" />;
    case 'chef':
      return <ChefHat className={`${cls} ${isCushion ? 'text-[#A46033]' : ''}`} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={`${cls} ${isCushion ? 'text-[#8B5A48]' : ''}`} aria-hidden="true" />;
    case 'users':
      return <Users className={`${cls} ${isCushion ? 'text-[#6A5A78]' : ''}`} aria-hidden="true" />;
  }
}

const CUSHION_WELL_TINTS: Record<HighlightItem['icon'], string> = {
  leaf: 'bg-[#DFE9E1]',
  chef: 'bg-[#F5E3D2]',
  sparkles: 'bg-[#F3E1DA]',
  users: 'bg-[#EAE4F0]',
};

export function Highlights() {
  const { isCushion } = useUIStyle();

  if (isCushion) {
    return (
      <section
        id="highlights"
        aria-label="Restaurant highlights"
        className="py-6 sm:py-8 bg-[#F7F1EB]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {RESTAURANT_CONFIG.highlights.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.35 }}
                whileHover={{ y: -4 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 22,
                  delay: idx * 0.07,
                }}
                className="group p-5 rounded-[1.5rem] cushion-card flex items-center gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${CUSHION_WELL_TINTS[item.icon]} border border-white/80 shadow-[inset_2px_2px_6px_rgba(120,90,70,0.09),inset_-2px_-2px_6px_rgba(255,255,255,0.85)] flex items-center justify-center shrink-0`}
                >
                  <HighlightIcon icon={item.icon} isCushion />
                </div>
                <div className="min-w-0">
                  <h2 className="font-serif text-base font-semibold text-[#382B25] leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#6E5B52] mt-0.5 leading-snug">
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
                <HighlightIcon icon={item.icon} isCushion={false} />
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

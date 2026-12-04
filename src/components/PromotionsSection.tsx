import { motion } from 'motion/react';
import { Calendar, Sparkles, Tag } from 'lucide-react';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

export function PromotionsSection() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();

  if (!publicData.sections.promotions || publicData.promotions.length === 0) {
    return null;
  }

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className={`py-14 sm:py-16 transition-colors duration-300 ${
        isCushion
          ? 'bg-[#F7F1EB]'
          : 'bg-[#FFF8F2] border-t border-[#171412]/6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p
              className={`text-xs font-semibold tracking-[0.2em] uppercase inline-flex items-center gap-1.5 ${
                isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Special Offers &amp; Promotions
            </p>
            <h2
              id="offers-heading"
              className={`mt-2 font-serif font-semibold leading-tight ${
                isCushion ? 'text-[#382B25]' : 'text-[#171412]'
              }`}
              style={{ fontSize: 'clamp(1.65rem, 3vw, 2.35rem)' }}
            >
              Current Kitchen Highlights
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {publicData.promotions.map((promo, idx) => (
            <motion.article
              key={promo.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                type: 'spring',
                stiffness: 230,
                damping: 24,
                delay: idx * 0.06,
              }}
              className={`overflow-hidden flex flex-col sm:flex-row ${
                isCushion
                  ? 'rounded-[1.75rem] cushion-card cushion-card-hover'
                  : 'rounded-2xl bg-[#171412] text-[#FFF8F2] border border-[#E8B85B]/25 shadow-[0_12px_32px_rgba(23,20,18,0.12)]'
              }`}
            >
              {promo.bannerUrl && (
                <div className="sm:w-44 h-44 sm:h-auto shrink-0 overflow-hidden bg-black/10">
                  <img
                    src={promo.bannerUrl}
                    alt={promo.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div>
                  {promo.discountText && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold mb-3 ${
                        isCushion
                          ? 'bg-[#F5E3D2] text-[#A46033]'
                          : 'bg-[#E8B85B]/15 text-[#E8B85B] border border-[#E8B85B]/30'
                      }`}
                    >
                      <Tag className="w-3 h-3" aria-hidden="true" />
                      {promo.discountText}
                    </span>
                  )}

                  <h3
                    className={`font-serif text-xl font-semibold ${
                      isCushion ? 'text-[#382B25]' : 'text-[#FFF8F2]'
                    }`}
                  >
                    {promo.title}
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isCushion ? 'text-[#6E5B52]' : 'text-[#FFF8F2]/75'
                    }`}
                  >
                    {promo.description}
                  </p>
                </div>

                {(promo.startDate || promo.endDate) && (
                  <p
                    className={`text-xs inline-flex items-center gap-1.5 pt-2 ${
                      isCushion ? 'text-[#A46033]' : 'text-[#F5DDA6]/75'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Valid {promo.startDate || 'now'}
                    {promo.endDate ? ` – ${promo.endDate}` : ''}
                  </p>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

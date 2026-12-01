import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Info, ShoppingBag, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

interface OrderOnlineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OrderOnlineModal({ isOpen, onClose }: OrderOnlineModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const configuredChannels = [
    { label: 'Order Direct', url: RESTAURANT_CONFIG.ordering.directOrderUrl },
    { label: 'Delivery Partner 1', url: RESTAURANT_CONFIG.ordering.zomatoUrl },
    { label: 'Delivery Partner 2', url: RESTAURANT_CONFIG.ordering.swiggyUrl },
  ].filter((c) => Boolean(c.url.trim()));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-online-modal-title"
          className="fixed inset-0 z-50 bg-[#171412]/78 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FFF8F2] rounded-2xl border border-[#E8B85B]/40 shadow-2xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#171412] text-[#E8B85B] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6B4028]">
                    {RESTAURANT_CONFIG.brand.name}
                  </p>
                  <h3
                    id="order-online-modal-title"
                    className="font-serif text-2xl font-semibold text-[#171412]"
                  >
                    Order Online
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close online ordering dialog"
                className="w-9 h-9 rounded-lg bg-[#171412]/6 hover:bg-[#171412]/12 flex items-center justify-center text-[#171412] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {configuredChannels.length > 0 ? (
              <div className="mt-6 space-y-3">
                <p className="text-sm text-[#171412]/75">
                  Choose an ordering link configured for{' '}
                  {RESTAURANT_CONFIG.brand.name}:
                </p>
                {configuredChannels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-between px-5 py-3.5 rounded-xl bg-white border border-[#171412]/12 hover:border-[#E8B85B] text-sm font-semibold text-[#171412] transition-colors"
                  >
                    <span>{channel.label}</span>
                    <ExternalLink className="w-4 h-4 text-[#6B4028]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="p-4 sm:p-5 rounded-xl bg-white border border-[#E8B85B]/45 flex items-start gap-3">
                  <Info
                    className="w-5 h-5 text-[#6B4028] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-sm text-[#171412]/85 leading-relaxed">
                    <p className="font-medium text-[#171412]">
                      {RESTAURANT_CONFIG.ordering.demoMessage}
                    </p>
                    <p className="mt-2 text-xs text-[#171412]/62">
                      No real payment processing or third-party restaurant
                      account is connected. Owners can add direct ordering or
                      delivery partner links in{' '}
                      <code className="text-[#6B4028] font-mono">
                        src/config/restaurantConfig.ts
                      </code>
                      .
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#171412]/65">
                  <div className="p-3.5 rounded-xl bg-[#171412]/[0.03] border border-[#171412]/8">
                    <span className="font-semibold text-[#171412] block">
                      Direct Ordering URL
                    </span>
                    <span className="mt-1 block">Not configured (Demo mode)</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#171412]/[0.03] border border-[#171412]/8">
                    <span className="font-semibold text-[#171412] block">
                      Delivery Partner Links
                    </span>
                    <span className="mt-1 block">Not configured (Demo mode)</span>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-7 pt-5 border-t border-[#171412]/10 flex flex-wrap items-center justify-between gap-3">
              <a
                href="#menu"
                onClick={onClose}
                className="text-sm font-semibold text-[#6B4028] hover:text-[#171412] transition-colors"
              >
                Browse Demo Menu →
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold text-[#FFF8F2] bg-[#171412] hover:bg-[#6B4028] rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

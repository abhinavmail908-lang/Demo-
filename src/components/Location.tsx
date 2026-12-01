import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  Compass,
  Info,
  Mail,
  MapPin,
  Minus,
  Navigation,
  Phone,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

export function Location() {
  const [zoom, setZoom] = useState(1);
  const [showDirectionsInfo, setShowDirectionsInfo] = useState(false);

  const hasGoogleMapsKey = Boolean(RESTAURANT_CONFIG.mapConfig.apiKey.trim());

  const handleZoomIn = () => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => setZoom(1);

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="py-20 sm:py-24 lg:py-28 bg-[#FAF1E8]/75 border-t border-[#171412]/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4028]">
            Find Us · Fictional Demo Location
          </p>
          <h2
            id="location-heading"
            className="mt-3 font-serif font-semibold text-[#171412] leading-tight"
            style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
          >
            Visit Demo Resto
          </h2>
          <p className="mt-3 text-base text-[#171412]/72 leading-relaxed">
            Located on our fictional Main Market Road in Civil Lines, Azamgarh.
            This section illustrates a restaurant location finder with an
            optional Google Maps API configuration.
          </p>
        </motion.div>

        {/* Two-Column Location Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Fictional Architectural Demo Map or Configured Map Embed */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#1B1714] border border-[#171412]/12 min-h-[340px] sm:min-h-[420px] flex flex-col justify-between shadow-[0_14px_38px_rgba(23,20,18,0.08)]"
          >
            {hasGoogleMapsKey ? (
              <iframe
                title="Configured restaurant map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[380px] border-0"
                src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
                  RESTAURANT_CONFIG.mapConfig.apiKey
                )}&q=${encodeURIComponent('Civil Lines, Azamgarh, Uttar Pradesh 276001, India')}`}
              />
            ) : (
              <>
                {/* Stylized Fictional Street Map Canvas */}
                <div className="relative flex-1 overflow-hidden select-none">
                  <div
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={{ transform: `scale(${zoom})` }}
                  >
                    <svg
                      viewBox="0 0 800 500"
                      className="w-full h-full object-cover"
                      xmlns="http://www.w3.org/2000/svg"
                      role="img"
                      aria-label="Fictional street map placeholder for Demo Resto in Civil Lines, Azamgarh"
                    >
                      {/* Warm dark charcoal map base */}
                      <rect width="800" height="500" fill="#1E1916" />

                      {/* Subtle urban blocks */}
                      <rect x="40" y="38" width="160" height="105" rx="8" fill="#27211D" />
                      <rect x="235" y="38" width="175" height="105" rx="8" fill="#27211D" />
                      <rect x="445" y="38" width="150" height="115" rx="8" fill="#27211D" />
                      <rect x="625" y="38" width="135" height="115" rx="8" fill="#27211D" />

                      <rect x="40" y="185" width="155" height="125" rx="8" fill="#251F1B" />
                      <rect x="235" y="185" width="175" height="115" rx="8" fill="#2C241E" stroke="#E8B85B" strokeOpacity="0.22" />
                      <rect x="445" y="195" width="150" height="105" rx="8" fill="#251F1B" />
                      <rect x="625" y="195" width="135" height="120" rx="8" fill="#251F1B" />

                      <rect x="40" y="345" width="170" height="115" rx="8" fill="#241E1A" />
                      <rect x="245" y="340" width="180" height="120" rx="8" fill="#241E1A" />
                      <rect x="455" y="340" width="140" height="120" rx="8" fill="#2A261E" />
                      <rect x="625" y="345" width="135" height="115" rx="8" fill="#241E1A" />

                      {/* Green park placeholder block */}
                      <rect x="466" y="352" width="118" height="96" rx="10" fill="#253326" />
                      <text x="525" y="405" textAnchor="middle" fill="#8EAD8F" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
                        Civil Park (Demo)
                      </text>

                      {/* Primary Roads */}
                      <path d="M0 165 H800" stroke="#3B312A" strokeWidth="18" />
                      <path d="M0 165 H800" stroke="#E8B85B" strokeOpacity="0.38" strokeWidth="1.5" strokeDasharray="8 8" />

                      <path d="M0 322 H800" stroke="#352C26" strokeWidth="14" />
                      <path d="M218 0 V500" stroke="#3B312A" strokeWidth="16" />
                      <path d="M428 0 V500" stroke="#352C26" strokeWidth="14" />
                      <path d="M610 0 V500" stroke="#322A24" strokeWidth="12" />

                      {/* Roundabout */}
                      <circle cx="428" cy="165" r="24" fill="#1E1916" stroke="#E8B85B" strokeOpacity="0.45" strokeWidth="2.5" />
                      <circle cx="428" cy="165" r="10" fill="#3B312A" />

                      {/* Street Labels */}
                      <text x="115" y="169" fill="#F5DDA6" fillOpacity="0.82" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                        MAIN MARKET ROAD
                      </text>
                      <text x="512" y="169" fill="#F5DDA6" fillOpacity="0.65" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                        CIVIL LINES AVE (DEMO)
                      </text>
                      <text x="214" y="425" fill="#F5DDA6" fillOpacity="0.55" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" transform="rotate(-90 214 425)">
                        STATION LINK RD
                      </text>

                      {/* Fictional Demo Resto Pin */}
                      <g transform="translate(322, 232)">
                        <circle cx="0" cy="0" r="34" fill="#E8B85B" fillOpacity="0.14" />
                        <circle cx="0" cy="0" r="20" fill="#E8B85B" fillOpacity="0.22" />
                        <path
                          d="M0 -24 C-11 -24 -19 -15 -19 -4 C-19 9 0 26 0 26 C0 26 19 9 19 -4 C19 -15 11 -24 0 -24 Z"
                          fill="#E8B85B"
                          stroke="#171412"
                          strokeWidth="2"
                        />
                        <circle cx="0" cy="-5" r="6" fill="#171412" />
                        <rect x="-78" y="34" width="156" height="40" rx="8" fill="#171412" fillOpacity="0.92" stroke="#E8B85B" strokeOpacity="0.55" />
                        <text x="0" y="51" textAnchor="middle" fill="#FFF8F2" fontSize="13" fontWeight="600" fontFamily="Playfair Display, Georgia, serif">
                          {RESTAURANT_CONFIG.brand.name}
                        </text>
                        <text x="0" y="66" textAnchor="middle" fill="#F5DDA6" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                          Fictional Map Marker
                        </text>
                      </g>
                    </svg>
                  </div>

                  {/* Top-left Map Status Label (clean translucent surface) */}
                  <div className="absolute top-4 left-4 right-16 sm:right-auto bg-[#171412]/88 backdrop-blur-sm border border-white/12 rounded-lg px-3.5 py-2 flex items-center gap-2 text-xs text-[#F5DDA6]">
                    <Compass className="w-4 h-4 text-[#E8B85B] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Demo Map Placeholder · Fictional Location
                    </span>
                  </div>

                  {/* Interactive Zoom Controls */}
                  <div className="absolute top-4 right-4 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={handleZoomIn}
                      aria-label="Zoom in demo map"
                      className="w-9 h-9 rounded-lg bg-[#171412]/88 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleZoomOut}
                      aria-label="Zoom out demo map"
                      className="w-9 h-9 rounded-lg bg-[#171412]/88 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset demo map view"
                      className="w-9 h-9 rounded-lg bg-[#171412]/88 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Bottom Map Configuration Footer Note */}
                <div className="px-5 py-3.5 bg-[#171412] border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#FFF8F2]/65">
                  <span>{RESTAURANT_CONFIG.mapConfig.demoCoordsLabel}</span>
                  <span>
                    Optional Google Maps key configurable via{' '}
                    <code className="text-[#F5DDA6]">VITE_GOOGLE_MAPS_API_KEY</code>
                  </span>
                </div>
              </>
            )}
          </motion.div>

          {/* Right: Address & Hours Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 bg-white rounded-2xl border border-[#171412]/10 p-6 sm:p-8 shadow-[0_14px_38px_rgba(23,20,18,0.06)] flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#6B4028]">
                {RESTAURANT_CONFIG.brand.category}
              </p>
              <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#171412]">
                {RESTAURANT_CONFIG.brand.name}
              </h3>

              <div className="mt-7 space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className="w-5 h-5 text-[#6B4028] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                      Address (Fictional Demo)
                    </h4>
                    <p className="mt-1 text-sm sm:text-base text-[#171412] leading-relaxed">
                      {RESTAURANT_CONFIG.contact.addressLine1},<br />
                      {RESTAURANT_CONFIG.contact.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#171412]/8 flex items-start gap-3.5">
                  <Clock
                    className="w-5 h-5 text-[#6B4028] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#171412]/55">
                      Opening Hours (Demo)
                    </h4>
                    <p className="mt-1 text-sm sm:text-base font-medium text-[#171412]">
                      {RESTAURANT_CONFIG.contact.openingHoursLabel}
                    </p>
                    <p className="text-sm text-[#171412]/72 tabular-nums">
                      {RESTAURANT_CONFIG.contact.openingHoursTime}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#171412]/8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2.5">
                    <Phone
                      className="w-4 h-4 text-[#6B4028] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#171412]/50">
                        Demo Phone
                      </span>
                      <a
                        href={RESTAURANT_CONFIG.contact.phoneHref}
                        className="text-sm font-medium text-[#171412] hover:text-[#6B4028] transition-colors tabular-nums"
                      >
                        {RESTAURANT_CONFIG.contact.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail
                      className="w-4 h-4 text-[#6B4028] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#171412]/50">
                        Demo Email
                      </span>
                      <a
                        href={RESTAURANT_CONFIG.contact.emailHref}
                        className="text-sm font-medium text-[#171412] hover:text-[#6B4028] transition-colors break-all"
                      >
                        {RESTAURANT_CONFIG.contact.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Get Directions Action + Fictional Disclosure */}
            <div className="mt-8 pt-6 border-t border-[#171412]/10">
              <button
                type="button"
                onClick={() => setShowDirectionsInfo((prev) => !prev)}
                aria-expanded={showDirectionsInfo}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6] active:scale-[0.99] rounded-lg transition-all duration-200 cursor-pointer"
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>Get Directions</span>
              </button>

              <AnimatePresence initial={false}>
                {showDirectionsInfo && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    role="status"
                    className="mt-4 p-4 rounded-xl bg-[#FFF8F2] border border-[#E8B85B]/45 text-xs sm:text-sm text-[#171412]/80 leading-relaxed flex items-start gap-2.5"
                  >
                    <Info
                      className="w-4 h-4 text-[#6B4028] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#171412]">
                        Fictional Demo Location Placeholder
                      </p>
                      <p className="mt-1">
                        {RESTAURANT_CONFIG.mapConfig.directionsNote}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

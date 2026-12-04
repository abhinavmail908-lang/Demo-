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
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';

export function Location() {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [zoom, setZoom] = useState(1);
  const [showDirectionsInfo, setShowDirectionsInfo] = useState(false);

  const phoneHref = `tel:${publicData.phone.replace(/[^+\d]/g, '')}`;
  const emailHref = `mailto:${publicData.email}`;

  const hasGoogleMapsKey = Boolean(RESTAURANT_CONFIG.mapConfig.apiKey.trim());

  const handleZoomIn = () => setZoom((z) => Math.min(1.35, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  const handleReset = () => setZoom(1);

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className={`py-20 sm:py-24 lg:py-28 transition-colors duration-300 ${
        isCushion
          ? 'bg-[#F1E8DF]/85'
          : 'bg-[#FAF1E8]/75 border-t border-[#171412]/8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="max-w-2xl"
        >
          <p
            className={`text-xs font-semibold tracking-[0.2em] uppercase ${
              isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
            }`}
          >
            Find Us · Fictional Demo Location
          </p>
          <h2
            id="location-heading"
            className={`mt-3 font-serif font-semibold leading-tight ${
              isCushion ? 'text-[#382B25]' : 'text-[#171412]'
            }`}
            style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
          >
            Visit {publicData.name}
          </h2>
          <p
            className={`mt-3 text-base leading-relaxed ${
              isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/72'
            }`}
          >
            Located on our fictional Main Market Road in Civil Lines, Azamgarh.
            This section illustrates a restaurant location finder with an
            optional Google Maps API configuration.
          </p>
        </motion.div>

        {/* Two-Column Location Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Stylized Fictional Architectural Demo Map or Configured Map Embed */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
            className={`lg:col-span-7 relative overflow-hidden min-h-[340px] sm:min-h-[420px] flex flex-col justify-between ${
              isCushion
                ? 'p-2.5 rounded-[2rem] cushion-card'
                : 'rounded-2xl bg-[#1B1714] border border-[#171412]/12 shadow-[0_14px_38px_rgba(23,20,18,0.08)]'
            }`}
          >
            <div
              className={`relative flex-1 flex flex-col justify-between overflow-hidden ${
                isCushion ? 'rounded-[1.45rem] bg-[#EFE5DC]' : ''
              }`}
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
                        {/* Map Base */}
                        <rect
                          width="800"
                          height="500"
                          fill={isCushion ? '#F4ECE3' : '#1E1916'}
                        />

                        {/* Urban blocks */}
                        <rect x="40" y="38" width="160" height="105" rx="14" fill={isCushion ? '#EAE0D5' : '#27211D'} />
                        <rect x="235" y="38" width="175" height="105" rx="14" fill={isCushion ? '#EAE0D5' : '#27211D'} />
                        <rect x="445" y="38" width="150" height="115" rx="14" fill={isCushion ? '#EAE0D5' : '#27211D'} />
                        <rect x="625" y="38" width="135" height="115" rx="14" fill={isCushion ? '#EAE0D5' : '#27211D'} />

                        <rect x="40" y="185" width="155" height="125" rx="14" fill={isCushion ? '#EDE3D9' : '#251F1B'} />
                        <rect
                          x="235"
                          y="185"
                          width="175"
                          height="115"
                          rx="14"
                          fill={isCushion ? '#F7E7D9' : '#2C241E'}
                          stroke={isCushion ? '#D99B66' : '#E8B85B'}
                          strokeOpacity={isCushion ? '0.45' : '0.22'}
                        />
                        <rect x="445" y="195" width="150" height="105" rx="14" fill={isCushion ? '#EDE3D9' : '#251F1B'} />
                        <rect x="625" y="195" width="135" height="120" rx="14" fill={isCushion ? '#EDE3D9' : '#251F1B'} />

                        <rect x="40" y="345" width="170" height="115" rx="14" fill={isCushion ? '#EAE0D5' : '#241E1A'} />
                        <rect x="245" y="340" width="180" height="120" rx="14" fill={isCushion ? '#EAE0D5' : '#241E1A'} />
                        <rect x="455" y="340" width="140" height="120" rx="14" fill={isCushion ? '#E5ECE6' : '#2A261E'} />
                        <rect x="625" y="345" width="135" height="115" rx="14" fill={isCushion ? '#EAE0D5' : '#241E1A'} />

                        {/* Park placeholder block */}
                        <rect x="466" y="352" width="118" height="96" rx="14" fill={isCushion ? '#D4E4D7' : '#253326'} />
                        <text
                          x="525"
                          y="405"
                          textAnchor="middle"
                          fill={isCushion ? '#46674D' : '#8EAD8F'}
                          fontSize="11"
                          fontWeight="500"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          Civil Park (Demo)
                        </text>

                        {/* Primary Roads */}
                        <path d="M0 165 H800" stroke={isCushion ? '#FDF9F5' : '#3B312A'} strokeWidth="18" />
                        <path
                          d="M0 165 H800"
                          stroke={isCushion ? '#D99B66' : '#E8B85B'}
                          strokeOpacity={isCushion ? '0.45' : '0.38'}
                          strokeWidth="1.5"
                          strokeDasharray="8 8"
                        />

                        <path d="M0 322 H800" stroke={isCushion ? '#FAF4EE' : '#352C26'} strokeWidth="14" />
                        <path d="M218 0 V500" stroke={isCushion ? '#FDF9F5' : '#3B312A'} strokeWidth="16" />
                        <path d="M428 0 V500" stroke={isCushion ? '#FAF4EE' : '#352C26'} strokeWidth="14" />
                        <path d="M610 0 V500" stroke={isCushion ? '#FAF4EE' : '#322A24'} strokeWidth="12" />

                        {/* Roundabout */}
                        <circle
                          cx="428"
                          cy="165"
                          r="24"
                          fill={isCushion ? '#F4ECE3' : '#1E1916'}
                          stroke={isCushion ? '#D99B66' : '#E8B85B'}
                          strokeOpacity="0.5"
                          strokeWidth="2.5"
                        />
                        <circle cx="428" cy="165" r="10" fill={isCushion ? '#E5D8CB' : '#3B312A'} />

                        {/* Street Labels */}
                        <text
                          x="115"
                          y="169"
                          fill={isCushion ? '#8B5630' : '#F5DDA6'}
                          fillOpacity="0.88"
                          fontSize="11"
                          fontWeight="600"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          MAIN MARKET ROAD
                        </text>
                        <text
                          x="512"
                          y="169"
                          fill={isCushion ? '#7A6356' : '#F5DDA6'}
                          fillOpacity="0.75"
                          fontSize="10"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          CIVIL LINES AVE (DEMO)
                        </text>
                        <text
                          x="214"
                          y="425"
                          fill={isCushion ? '#7A6356' : '#F5DDA6'}
                          fillOpacity="0.65"
                          fontSize="10"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                          transform="rotate(-90 214 425)"
                        >
                          STATION LINK RD
                        </text>

                        {/* Fictional Demo Resto Pin */}
                        <g transform="translate(322, 232)">
                          <circle cx="0" cy="0" r="34" fill={isCushion ? '#E2A974' : '#E8B85B'} fillOpacity="0.18" />
                          <circle cx="0" cy="0" r="20" fill={isCushion ? '#E2A974' : '#E8B85B'} fillOpacity="0.28" />
                          <path
                            d="M0 -24 C-11 -24 -19 -15 -19 -4 C-19 9 0 26 0 26 C0 26 19 9 19 -4 C19 -15 11 -24 0 -24 Z"
                            fill={isCushion ? '#D9955B' : '#E8B85B'}
                            stroke={isCushion ? '#FDF9F5' : '#171412'}
                            strokeWidth="2.2"
                          />
                          <circle cx="0" cy="-5" r="6" fill={isCushion ? '#FDF9F5' : '#171412'} />
                          <rect
                            x="-78"
                            y="34"
                            width="156"
                            height="40"
                            rx="12"
                            fill={isCushion ? '#FDF9F5' : '#171412'}
                            fillOpacity="0.95"
                            stroke={isCushion ? '#D99B66' : '#E8B85B'}
                            strokeOpacity="0.55"
                          />
                          <text
                            x="0"
                            y="51"
                            textAnchor="middle"
                            fill={isCushion ? '#382B25' : '#FFF8F2'}
                            fontSize="13"
                            fontWeight="600"
                            fontFamily="Playfair Display, Georgia, serif"
                          >
                            {publicData.name}
                          </text>
                          <text
                            x="0"
                            y="66"
                            textAnchor="middle"
                            fill={isCushion ? '#A46033' : '#F5DDA6'}
                            fontSize="9.5"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            Fictional Map Marker
                          </text>
                        </g>
                      </svg>
                    </div>

                    {/* Top-left Map Status Label */}
                    <div
                      className={`absolute top-4 left-4 right-16 sm:right-auto px-3.5 py-2 flex items-center gap-2 text-xs ${
                        isCushion
                          ? 'rounded-2xl cushion-card text-[#382B25]'
                          : 'rounded-lg bg-[#171412]/88 backdrop-blur-sm border border-white/12 text-[#F5DDA6]'
                      }`}
                    >
                      <Compass
                        className={`w-4 h-4 shrink-0 ${
                          isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        Demo Map Placeholder · Fictional Location
                      </span>
                    </div>

                    {/* Interactive Zoom Controls */}
                    <div className="absolute top-4 right-4 flex flex-col gap-1.5">
                      {[
                        { fn: handleZoomIn, label: 'Zoom in demo map', icon: <Plus className="w-4 h-4" aria-hidden="true" /> },
                        { fn: handleZoomOut, label: 'Zoom out demo map', icon: <Minus className="w-4 h-4" aria-hidden="true" /> },
                        { fn: handleReset, label: 'Reset demo map view', icon: <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> },
                      ].map((btn) => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={btn.fn}
                          aria-label={btn.label}
                          className={`w-9 h-9 flex items-center justify-center transition-colors cursor-pointer ${
                            isCushion
                              ? 'rounded-xl cushion-btn-soft text-[#382B25]'
                              : 'rounded-lg bg-[#171412]/88 hover:bg-[#E8B85B] text-[#FFF8F2] hover:text-[#171412] border border-white/15'
                          }`}
                        >
                          {btn.icon}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Map Configuration Footer Note */}
                  <div
                    className={`px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                      isCushion
                        ? 'bg-[#FDF9F5]/90 border-[#382B25]/8 text-[#6E5B52]'
                        : 'bg-[#171412] border-white/10 text-[#FFF8F2]/65'
                    }`}
                  >
                    <span>{RESTAURANT_CONFIG.mapConfig.demoCoordsLabel}</span>
                    <span>
                      Optional Google Maps key configurable via{' '}
                      <code className={isCushion ? 'text-[#A46033]' : 'text-[#F5DDA6]'}>
                        VITE_GOOGLE_MAPS_API_KEY
                      </code>
                    </span>
                  </div>
                </>
              )}
            </div>
          </motion.div>

          {/* Right: Address & Hours Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 210, damping: 24, delay: 0.08 }}
            className={`lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between ${
              isCushion
                ? 'rounded-[2rem] cushion-card'
                : 'bg-white rounded-2xl border border-[#171412]/10 shadow-[0_14px_38px_rgba(23,20,18,0.06)]'
            }`}
          >
            <div>
              <p
                className={`text-xs font-semibold tracking-[0.18em] uppercase ${
                  isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                }`}
              >
                {RESTAURANT_CONFIG.brand.category}
              </p>
              <h3
                className={`mt-2 font-serif text-2xl sm:text-3xl font-semibold ${
                  isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                }`}
              >
                {publicData.name}
              </h3>

              <div className="mt-7 space-y-5">
                <div className="flex items-start gap-3.5">
                  <MapPin
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#6B4028]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <h4
                      className={`font-sans text-xs font-semibold uppercase tracking-wider ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/55'
                      }`}
                    >
                      Address (Fictional Demo)
                    </h4>
                    <p
                      className={`mt-1 text-sm sm:text-base leading-relaxed ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                      }`}
                    >
                      {publicData.address}
                    </p>
                  </div>
                </div>

                <div
                  className={`pt-5 border-t flex items-start gap-3.5 ${
                    isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
                  }`}
                >
                  <Clock
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      isCushion ? 'text-[#B36E3B]' : 'text-[#6B4028]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <h4
                      className={`font-sans text-xs font-semibold uppercase tracking-wider ${
                        isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/55'
                      }`}
                    >
                      Opening Hours (Demo)
                    </h4>
                    <p
                      className={`mt-1 text-sm sm:text-base font-medium tabular-nums ${
                        isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                      }`}
                    >
                      {publicData.openingHoursSummary}
                    </p>
                  </div>
                </div>

                <div
                  className={`pt-5 border-t grid grid-cols-1 sm:grid-cols-2 gap-4 ${
                    isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/8'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <Phone
                      className={`w-4 h-4 shrink-0 mt-1 ${
                        isCushion ? 'text-[#B36E3B]' : 'text-[#6B4028]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span
                        className={`block text-[11px] font-semibold uppercase tracking-wider ${
                          isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/50'
                        }`}
                      >
                        Demo Phone
                      </span>
                      <a
                        href={phoneHref}
                        className={`text-sm font-medium transition-colors tabular-nums ${
                          isCushion
                            ? 'text-[#382B25] hover:text-[#A46033]'
                            : 'text-[#171412] hover:text-[#6B4028]'
                        }`}
                      >
                        {publicData.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Mail
                      className={`w-4 h-4 shrink-0 mt-1 ${
                        isCushion ? 'text-[#B36E3B]' : 'text-[#6B4028]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span
                        className={`block text-[11px] font-semibold uppercase tracking-wider ${
                          isCushion ? 'text-[#6E5B52]' : 'text-[#171412]/50'
                        }`}
                      >
                        Demo Email
                      </span>
                      <a
                        href={emailHref}
                        className={`text-sm font-medium transition-colors break-all ${
                          isCushion
                            ? 'text-[#382B25] hover:text-[#A46033]'
                            : 'text-[#171412] hover:text-[#6B4028]'
                        }`}
                      >
                        {publicData.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Get Directions Action + Fictional Disclosure */}
            <div
              className={`mt-8 pt-6 border-t ${
                isCushion ? 'border-[#382B25]/8' : 'border-[#171412]/10'
              }`}
            >
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                onClick={() => setShowDirectionsInfo((prev) => !prev)}
                aria-expanded={showDirectionsInfo}
                className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isCushion
                    ? 'rounded-2xl cushion-btn-primary'
                    : 'rounded-lg text-[#171412] bg-[#E8B85B] hover:bg-[#F5DDA6]'
                }`}
              >
                <Navigation className="w-4 h-4" aria-hidden="true" />
                <span>Get Directions</span>
              </motion.button>

              <AnimatePresence initial={false}>
                {showDirectionsInfo && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                    role="status"
                    className={`mt-4 p-4 text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                      isCushion
                        ? 'rounded-2xl cushion-well text-[#5A483F]'
                        : 'rounded-xl bg-[#FFF8F2] border border-[#E8B85B]/45 text-[#171412]/80'
                    }`}
                  >
                    <Info
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isCushion ? 'text-[#A46033]' : 'text-[#6B4028]'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p
                        className={`font-semibold ${
                          isCushion ? 'text-[#382B25]' : 'text-[#171412]'
                        }`}
                      >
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

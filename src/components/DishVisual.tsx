import { useState } from 'react';
import { Utensils } from 'lucide-react';
import type { DishIllustrationId } from '../config/restaurantConfig';

interface DishVisualProps {
  name: string;
  category: string;
  image?: string;
  illustrationId?: DishIllustrationId;
  className?: string;
  priority?: boolean;
}

function EditorialDishIllustration({
  illustrationId,
  name,
  category,
}: {
  illustrationId: DishIllustrationId;
  name: string;
  category: string;
}) {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#1D1714]"
      role="img"
      aria-label={`${name} — ${category} culinary illustration`}
    >
      {/* Warm golden dining table ambient spotlight */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(232, 184, 91, 0.24) 0%, rgba(107, 64, 40, 0.22) 38%, rgba(23, 20, 18, 0.96) 82%)',
        }}
      />
      {/* Subtle architectural menu frame lines */}
      <div className="absolute inset-3.5 border border-[#E8B85B]/20 rounded-lg pointer-events-none" />
      <div className="absolute inset-5 border border-[#F5DDA6]/10 rounded-md pointer-events-none" />

      {illustrationId === 'paneer-tikka' && (
        <svg
          viewBox="0 0 280 210"
          className="relative z-10 w-[82%] h-[82%] transition-transform duration-500 ease-out group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Dark stoneware platter shadow */}
          <ellipse cx="140" cy="144" rx="100" ry="30" fill="#0E0B09" fillOpacity="0.65" />
          {/* Ceramic platter */}
          <ellipse cx="140" cy="136" rx="96" ry="28" fill="#2A221E" stroke="#E8B85B" strokeOpacity="0.45" strokeWidth="1.2" />
          <ellipse cx="140" cy="135" rx="78" ry="20" fill="#211A17" stroke="#F5DDA6" strokeOpacity="0.2" strokeWidth="1" />
          {/* Metal skewer rod */}
          <line x1="48" y1="118" x2="234" y2="96" stroke="#C8A97E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="46" cy="118" r="4.5" stroke="#E8B85B" strokeWidth="1.8" />
          {/* Charred bell pepper & onion pieces */}
          <rect x="76" y="101" width="14" height="24" rx="4" transform="rotate(-8 76 101)" fill="#4D7C46" stroke="#8FBF7F" strokeWidth="0.9" />
          <rect x="130" y="94" width="13" height="24" rx="4" transform="rotate(-7 130 94)" fill="#B8442C" stroke="#E07A5F" strokeWidth="0.9" />
          <rect x="184" y="88" width="13" height="24" rx="4" transform="rotate(-6 184 88)" fill="#C97B2E" stroke="#F5DDA6" strokeWidth="0.9" />
          {/* Char-grilled Paneer Cubes */}
          <g transform="rotate(-7 108 109)">
            <rect x="92" y="93" width="32" height="32" rx="6" fill="#D98A3C" stroke="#F5DDA6" strokeWidth="1.2" />
            <path d="M97 101L119 101M98 111L118 111M100 119L116 119" stroke="#6B2C16" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          </g>
          <g transform="rotate(-7 162 103)">
            <rect x="146" y="87" width="32" height="32" rx="6" fill="#DF9544" stroke="#F5DDA6" strokeWidth="1.2" />
            <path d="M151 95L173 95M152 105L172 105M154 113L170 113" stroke="#6B2C16" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
          </g>
          {/* Mint Chutney Bowl */}
          <ellipse cx="206" cy="138" rx="22" ry="9" fill="#3A2F2A" stroke="#E8B85B" strokeOpacity="0.5" strokeWidth="1.1" />
          <ellipse cx="206" cy="136" rx="17" ry="6.2" fill="#4E8A57" />
          {/* Gentle aromatic steam wisps */}
          <path d="M110 76C106 66 116 60 112 50" stroke="#F5DDA6" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M158 70C154 60 164 54 160 44" stroke="#E8B85B" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}

      {illustrationId === 'veg-biryani' && (
        <svg
          viewBox="0 0 280 210"
          className="relative z-10 w-[82%] h-[82%] transition-transform duration-500 ease-out group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadow */}
          <ellipse cx="140" cy="158" rx="84" ry="20" fill="#0C0908" fillOpacity="0.65" />
          {/* Copper Dum Handi Body */}
          <path
            d="M78 104C72 132 90 156 140 156C190 156 208 132 202 104H78Z"
            fill="url(#copperHandi)"
            stroke="#E8B85B"
            strokeWidth="1.4"
          />
          {/* Handi Rim */}
          <ellipse cx="140" cy="104" rx="64" ry="16" fill="#2A201B" stroke="#E8B85B" strokeWidth="1.6" />
          {/* Saffron & Basmati Rice Mound */}
          <path
            d="M84 103C92 78 118 68 140 68C162 68 188 78 196 103C178 112 102 112 84 103Z"
            fill="#F5E6C8"
          />
          {/* Saffron streaks & caramelized onions */}
          <path d="M112 88C124 81 142 82 154 89" stroke="#E8A23B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M126 78C136 74 150 75 162 82" stroke="#D97724" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M100 96C116 92 134 96 148 94" stroke="#6B4028" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M150 97C162 93 174 96 182 99" stroke="#6B4028" strokeWidth="2.2" strokeLinecap="round" />
          {/* Fresh Mint Sprig */}
          <path d="M138 69C138 62 145 57 151 58C149 65 144 69 138 69Z" fill="#5A9A61" />
          <path d="M138 69C135 61 127 59 124 62C127 68 132 70 138 69Z" fill="#467E4D" />
          {/* Aromatic steam */}
          <path d="M120 58C116 48 126 42 122 32" stroke="#F5DDA6" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M144 52C140 42 150 36 146 26" stroke="#E8B85B" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M166 59C162 49 172 43 168 33" stroke="#F5DDA6" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
          <defs>
            <linearGradient id="copperHandi" x1="78" y1="104" x2="202" y2="156" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8C5130" />
              <stop offset="0.5" stopColor="#B87344" />
              <stop offset="1" stopColor="#5C321C" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {illustrationId === 'cold-coffee' && (
        <svg
          viewBox="0 0 280 210"
          className="relative z-10 w-[82%] h-[82%] transition-transform duration-500 ease-out group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Coaster Shadow */}
          <ellipse cx="140" cy="174" rx="54" ry="12" fill="#0B0807" fillOpacity="0.65" />
          <ellipse cx="140" cy="170" rx="46" ry="9" fill="#2A211C" stroke="#E8B85B" strokeOpacity="0.4" strokeWidth="1.1" />
          {/* Straw */}
          <path d="M153 34L142 152" stroke="#E8B85B" strokeWidth="3.2" strokeLinecap="round" />
          {/* Tall Café Glass Body */}
          <path
            d="M104 54L114 166C114.6 170 125 173 140 173C155 173 165.4 170 166 166L176 54H104Z"
            fill="url(#coffeeBody)"
            stroke="#F5DDA6"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          {/* Creamy Milk Swirls */}
          <path d="M111 102C125 110 154 96 169 106" stroke="#F5DDA6" strokeOpacity="0.35" strokeWidth="6" strokeLinecap="round" />
          <path d="M114 134C130 126 148 142 166 132" stroke="#FFF8F2" strokeOpacity="0.22" strokeWidth="5" strokeLinecap="round" />
          {/* Ice cubes */}
          <rect x="122" y="76" width="16" height="16" rx="3" transform="rotate(10 122 76)" fill="#FFF8F2" fillOpacity="0.22" stroke="#FFF8F2" strokeOpacity="0.4" />
          <rect x="144" y="84" width="15" height="15" rx="3" transform="rotate(-12 144 84)" fill="#FFF8F2" fillOpacity="0.2" stroke="#FFF8F2" strokeOpacity="0.38" />
          {/* Velvety Froth Crown */}
          <path
            d="M104 54C104 42 120 38 140 38C160 38 176 42 176 54C176 62 160 66 140 66C120 66 104 62 104 54Z"
            fill="#F6E6CE"
            stroke="#E8B85B"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
          {/* Cocoa Dusting */}
          <circle cx="132" cy="50" r="1.4" fill="#6B4028" />
          <circle cx="141" cy="48" r="1.6" fill="#6B4028" />
          <circle cx="148" cy="52" r="1.3" fill="#6B4028" />
          <circle cx="136" cy="54" r="1.2" fill="#6B4028" />
          {/* Coffee Beans beside glass */}
          <ellipse cx="90" cy="166" rx="7" ry="4.5" transform="rotate(-18 90 166)" fill="#4D2C1B" stroke="#E8B85B" strokeOpacity="0.35" />
          <ellipse cx="192" cy="164" rx="6.5" ry="4.2" transform="rotate(24 192 164)" fill="#4D2C1B" stroke="#E8B85B" strokeOpacity="0.35" />
          <defs>
            <linearGradient id="coffeeBody" x1="140" y1="54" x2="140" y2="173" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8E5B3A" />
              <stop offset="0.55" stopColor="#6B4028" />
              <stop offset="1" stopColor="#3B2114" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {illustrationId === 'lime-soda' && (
        <svg
          viewBox="0 0 280 210"
          className="relative z-10 w-[82%] h-[82%] transition-transform duration-500 ease-out group-hover:scale-105"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadow */}
          <ellipse cx="140" cy="174" rx="52" ry="11" fill="#0B0807" fillOpacity="0.65" />
          {/* Lime wheel on rim */}
          <circle cx="174" cy="60" r="18" fill="#6AA84F" stroke="#F5DDA6" strokeWidth="2" />
          <circle cx="174" cy="60" r="13" fill="#B7DC82" />
          <path d="M174 47V73M161 60H187M165 51L183 69M183 51L165 69" stroke="#F5FBE8" strokeWidth="1.2" />
          {/* Glass Silhouette */}
          <path
            d="M106 58L114 166C114.6 170 125 173 140 173C155 173 165.4 170 166 166L174 58H106Z"
            fill="url(#limeGlass)"
            stroke="#F5DDA6"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {/* Rim */}
          <ellipse cx="140" cy="58" rx="34" ry="7.5" fill="#FFF8F2" fillOpacity="0.12" stroke="#F5DDA6" strokeOpacity="0.7" strokeWidth="1.4" />
          {/* Ice & Mint inside */}
          <rect x="122" y="84" width="16" height="16" rx="3" transform="rotate(-14 122 84)" fill="#FFFFFF" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.45" />
          <rect x="142" y="106" width="16" height="16" rx="3" transform="rotate(14 142 106)" fill="#FFFFFF" fillOpacity="0.25" stroke="#FFFFFF" strokeOpacity="0.4" />
          <path d="M126 122C128 112 138 109 144 114C141 122 133 126 126 122Z" fill="#5A9A61" />
          <path d="M138 82C140 73 149 70 155 75C151 82 144 85 138 82Z" fill="#6BB073" />
          {/* Sparkling effervescence bubbles */}
          <circle cx="128" cy="148" r="2.2" fill="#FFF8F2" fillOpacity="0.65" />
          <circle cx="146" cy="138" r="1.8" fill="#FFF8F2" fillOpacity="0.6" />
          <circle cx="136" cy="100" r="2" fill="#FFF8F2" fillOpacity="0.65" />
          <circle cx="152" cy="88" r="1.6" fill="#E8B85B" fillOpacity="0.75" />
          <circle cx="126" cy="74" r="1.5" fill="#FFF8F2" fillOpacity="0.6" />
          <defs>
            <linearGradient id="limeGlass" x1="140" y1="58" x2="140" y2="173" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E6F2D5" stopOpacity="0.32" />
              <stop offset="0.55" stopColor="#A9CF86" stopOpacity="0.34" />
              <stop offset="1" stopColor="#5D8C4A" stopOpacity="0.48" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {/* Subtle bottom-left artisanal menu caption */}
      <span className="absolute bottom-3 left-4 text-[11px] tracking-wide text-[#F5DDA6]/75 font-medium">
        Chef&apos;s Menu Illustration
      </span>
    </div>
  );
}

export function DishVisual({
  name,
  category,
  image,
  illustrationId,
  className = '',
  priority = false,
}: DishVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (image && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#1D1714] ${className}`}>
        <img
          src={image}
          alt={`${name} — ${category} at Demo Resto`}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
    );
  }

  if (illustrationId) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${className}`}>
        <EditorialDishIllustration
          illustrationId={illustrationId}
          name={name}
          category={category}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#231D1A] via-[#171412] to-[#3B2518] text-[#F5DDA6] p-6 text-center ${className}`}
    >
      <Utensils className="w-8 h-8 mb-2 text-[#E8B85B]" aria-hidden="true" />
      <span className="font-serif text-base text-[#FFF8F2]">{name}</span>
      <span className="text-xs text-[#F5DDA6]/70 mt-1">{category}</span>
    </div>
  );
}

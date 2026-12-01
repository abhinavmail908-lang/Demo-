import { RESTAURANT_CONFIG } from '../config/restaurantConfig';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export function BrandLogo({ className = '', compact = false }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <svg
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="9"
          fill="#171412"
          fillOpacity="0.55"
          stroke="#E8B85B"
          strokeWidth="1.25"
        />
        <path
          d="M9.5 26.5H30.5"
          stroke="#E8B85B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M12 26.5C12 20.4 15.6 16 20 16C24.4 16 28 20.4 28 26.5"
          stroke="#F5DDA6"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        <path
          d="M20 13V15.8"
          stroke="#E8B85B"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="20" cy="12" r="1.4" fill="#E8B85B" />
        <path
          d="M11.5 30H28.5"
          stroke="#E8B85B"
          strokeOpacity="0.65"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-serif font-semibold tracking-tight text-[#FFF8F2] ${
          compact ? 'text-lg' : 'text-xl'
        }`}
      >
        {RESTAURANT_CONFIG.brand.name}
      </span>
    </span>
  );
}

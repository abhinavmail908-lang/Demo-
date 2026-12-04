import { useRestaurantData } from '../context/RestaurantDataContext';

interface BrandLogoProps {
  className?: string;
  tone?: 'light' | 'dark';
}

export function BrandLogo({ className = '', tone = 'light' }: BrandLogoProps) {
  const { publicData } = useRestaurantData();
  const isDarkText = tone === 'dark';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      {publicData.logoUrl ? (
        <img
          src={publicData.logoUrl}
          alt={publicData.name}
          className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg object-cover shrink-0 border border-[#E8B85B]/40"
        />
      ) : (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-7 h-7 lg:w-8 lg:h-8 shrink-0"
        >
          <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="11"
            fill={isDarkText ? '#F4E5D8' : '#171412'}
            fillOpacity={isDarkText ? '1' : '0.55'}
            stroke={isDarkText ? '#D59B69' : '#E8B85B'}
            strokeWidth="1.3"
          />
          <path
            d="M9.5 26.5H30.5"
            stroke={isDarkText ? '#B57644' : '#E8B85B'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M12 26.5C12 20.4 15.6 16 20 16C24.4 16 28 20.4 28 26.5"
            stroke={isDarkText ? '#6B4028' : '#F5DDA6'}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M20 13V15.8"
            stroke={isDarkText ? '#B57644' : '#E8B85B'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="20" cy="12" r="1.4" fill={isDarkText ? '#B57644' : '#E8B85B'} />
          <path
            d="M11.5 30H28.5"
            stroke={isDarkText ? '#B57644' : '#E8B85B'}
            strokeOpacity="0.65"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className={`font-serif font-semibold tracking-tight text-lg lg:text-xl transition-colors duration-300 ${
          isDarkText ? 'text-[#382B25]' : 'text-[#FFF8F2]'
        }`}
      >
        {publicData.name}
      </span>
    </span>
  );
}

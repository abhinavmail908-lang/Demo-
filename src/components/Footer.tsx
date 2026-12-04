import { useState } from 'react';
import { Clock, Lock, Mail, MapPin, Phone } from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type SocialLinkItem,
} from '../config/restaurantConfig';
import { useUIStyle } from '../context/UIStyleContext';
import { useRestaurantData } from '../context/RestaurantDataContext';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory: (category: string) => void;
  onOpenOrderModal: () => void;
  onOpenAdmin: () => void;
}

function SocialIcon({ id }: { id: SocialLinkItem['id'] }) {
  if (id === 'instagram') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (id === 'facebook') {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 4l11.733 16h4.267l-11.733-16z" />
      <path d="M4 20l6.768-6.768m2.46-2.46L20 4" />
    </svg>
  );
}

export function Footer({
  onSelectCategory,
  onOpenOrderModal,
  onOpenAdmin,
}: FooterProps) {
  const { isCushion } = useUIStyle();
  const { publicData } = useRestaurantData();
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const footerMenuCategories = publicData.menuCategories.filter(
    (category) => category !== 'All'
  );

  const phoneHref = `tel:${publicData.phone.replace(/[^+\d]/g, '')}`;
  const emailHref = `mailto:${publicData.email}`;

  const socialItems: SocialLinkItem[] = [
    { id: 'instagram', label: 'Instagram', url: publicData.socialLinks.instagram },
    { id: 'facebook', label: 'Facebook', url: publicData.socialLinks.facebook },
    { id: 'x', label: 'X', url: publicData.socialLinks.x },
  ];

  const handleMenuShortcut = (category: string) => {
    onSelectCategory(category);
    const menuEl = document.getElementById('menu');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSocialClick = (social: SocialLinkItem) => {
    if (social.url.trim()) {
      window.location.href = social.url;
      return;
    }
    setSocialNotice(
      `${social.label} link can be added anytime inside the Owner Admin Panel → Restaurant Info.`
    );
  };

  return (
    <footer
      className={`border-t transition-colors duration-300 pb-20 sm:pb-0 ${
        isCushion
          ? 'bg-[#EAE0D7] text-[#382B25] border-white/70'
          : 'bg-[#171412] text-[#FFF8F2] border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#home" aria-label={`${publicData.name} — Back to top`}>
              <BrandLogo tone={isCushion ? 'dark' : 'light'} />
            </a>
            <p
              className={`text-sm leading-relaxed max-w-sm ${
                isCushion ? 'text-[#6E5B52]' : 'text-[#FFF8F2]/70'
              }`}
            >
              {publicData.shortDescription}
            </p>

            {/* Configurable Social Links */}
            <div className="pt-2">
              <div className="flex items-center gap-2.5">
                {socialItems.map((social) => (
                  <button
                    key={social.id}
                    type="button"
                    onClick={() => handleSocialClick(social)}
                    aria-label={`${social.label} (configurable demo link)`}
                    className={`w-10 h-10 flex items-center justify-center transition-colors cursor-pointer ${
                      isCushion
                        ? 'rounded-2xl cushion-btn-soft text-[#382B25]'
                        : 'rounded-lg bg-white/6 hover:bg-[#E8B85B] text-[#FFF8F2]/80 hover:text-[#171412] border border-white/10'
                    }`}
                  >
                    <SocialIcon id={social.id} />
                  </button>
                ))}
              </div>
              {socialNotice && (
                <p
                  role="status"
                  className={`mt-3 text-xs leading-relaxed max-w-xs ${
                    isCushion ? 'text-[#A46033]' : 'text-[#F5DDA6]/85'
                  }`}
                >
                  {socialNotice}
                </p>
              )}
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="lg:col-span-2">
            <h3
              className={`font-sans text-xs font-semibold uppercase tracking-[0.18em] ${
                isCushion ? 'text-[#A46033]' : 'text-[#E8B85B]'
              }`}
            >
              Navigation
            </h3>
            <ul
              className={`mt-4 space-y-2.5 text-sm ${
                isCushion ? 'text-[#5A483F]' : 'text-[#FFF8F2]/75'
              }`}
            >
              {RESTAURANT_CONFIG.navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={`transition-colors ${
                      isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenOrderModal}
                  className={`transition-colors cursor-pointer ${
                    isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                  }`}
                >
                  Order Online
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  Owner Admin
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Menu Links */}
          <div className="lg:col-span-2">
            <h3
              className={`font-sans text-xs font-semibold uppercase tracking-[0.18em] ${
                isCushion ? 'text-[#A46033]' : 'text-[#E8B85B]'
              }`}
            >
              Menu
            </h3>
            <ul
              className={`mt-4 space-y-2.5 text-sm ${
                isCushion ? 'text-[#5A483F]' : 'text-[#FFF8F2]/75'
              }`}
            >
              {footerMenuCategories.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleMenuShortcut(category)}
                    className={`transition-colors cursor-pointer text-left ${
                      isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                    }`}
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Fictional Contact & Hours */}
          <div className="lg:col-span-4">
            <h3
              className={`font-sans text-xs font-semibold uppercase tracking-[0.18em] ${
                isCushion ? 'text-[#A46033]' : 'text-[#E8B85B]'
              }`}
            >
              Visit &amp; Hours (Demo)
            </h3>
            <ul
              className={`mt-4 space-y-3.5 text-sm ${
                isCushion ? 'text-[#5A483F]' : 'text-[#FFF8F2]/75'
              }`}
            >
              <li className="flex items-start gap-2.5">
                <MapPin
                  className={`w-4 h-4 shrink-0 mt-1 ${
                    isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                  }`}
                  aria-hidden="true"
                />
                <span className="leading-relaxed">
                  {publicData.address}
                </span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone
                  className={`w-4 h-4 shrink-0 ${
                    isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                  }`}
                  aria-hidden="true"
                />
                <a
                  href={phoneHref}
                  className={`transition-colors ${
                    isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                  }`}
                >
                  {publicData.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className={`w-4 h-4 shrink-0 ${
                    isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                  }`}
                  aria-hidden="true"
                />
                <a
                  href={emailHref}
                  className={`transition-colors break-all ${
                    isCushion ? 'hover:text-[#A46033]' : 'hover:text-[#E8B85B]'
                  }`}
                >
                  {publicData.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Clock
                  className={`w-4 h-4 shrink-0 ${
                    isCushion ? 'text-[#B36E3B]' : 'text-[#E8B85B]'
                  }`}
                  aria-hidden="true"
                />
                <span>{publicData.openingHoursSummary}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Demo Disclaimer */}
        <div
          className={`mt-14 pt-7 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
            isCushion
              ? 'border-[#382B25]/10 text-[#6E5B52]'
              : 'border-white/10 text-[#FFF8F2]/58'
          }`}
        >
          <p>
            © {RESTAURANT_CONFIG.brand.copyrightYear}{' '}
            {publicData.name}. All rights reserved.
          </p>
          <p className={isCushion ? 'text-[#A46033]' : 'text-[#F5DDA6]/75'}>
            {RESTAURANT_CONFIG.brand.demoDisclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}

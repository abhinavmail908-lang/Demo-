import { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  RESTAURANT_CONFIG,
  type MenuCategory,
  type SocialLinkItem,
} from '../config/restaurantConfig';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory: (category: MenuCategory) => void;
  onOpenOrderModal: () => void;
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

export function Footer({ onSelectCategory, onOpenOrderModal }: FooterProps) {
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const footerMenuCategories = RESTAURANT_CONFIG.menuCategories.filter(
    (category) => category !== 'All'
  );

  const handleMenuShortcut = (category: MenuCategory) => {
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
      `${social.label} profile link is not configured in demo mode. Owners can set social URLs in restaurantConfig.ts.`
    );
  };

  return (
    <footer className="bg-[#171412] text-[#FFF8F2] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#home" aria-label={`${RESTAURANT_CONFIG.brand.name} — Back to top`}>
              <BrandLogo />
            </a>
            <p className="text-sm text-[#FFF8F2]/70 leading-relaxed max-w-sm">
              {RESTAURANT_CONFIG.brand.shortDescription}
            </p>

            {/* Configurable Social Links */}
            <div className="pt-2">
              <div className="flex items-center gap-2.5">
                {RESTAURANT_CONFIG.socialLinks.map((social) => (
                  <button
                    key={social.id}
                    type="button"
                    onClick={() => handleSocialClick(social)}
                    aria-label={`${social.label} (configurable demo link)`}
                    className="w-10 h-10 rounded-lg bg-white/6 hover:bg-[#E8B85B] text-[#FFF8F2]/80 hover:text-[#171412] border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <SocialIcon id={social.id} />
                  </button>
                ))}
              </div>
              {socialNotice && (
                <p
                  role="status"
                  className="mt-3 text-xs text-[#F5DDA6]/85 leading-relaxed max-w-xs"
                >
                  {socialNotice}
                </p>
              )}
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#E8B85B]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF8F2]/75">
              {RESTAURANT_CONFIG.navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-[#E8B85B] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenOrderModal}
                  className="hover:text-[#E8B85B] transition-colors cursor-pointer"
                >
                  Order Online
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Menu Links */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#E8B85B]">
              Menu
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FFF8F2]/75">
              {footerMenuCategories.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleMenuShortcut(category)}
                    className="hover:text-[#E8B85B] transition-colors cursor-pointer text-left"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Fictional Contact & Hours */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#E8B85B]">
              Visit &amp; Hours (Demo)
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-[#FFF8F2]/75">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-[#E8B85B] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">
                  {RESTAURANT_CONFIG.contact.fullAddress}
                </span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Phone
                  className="w-4 h-4 text-[#E8B85B] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={RESTAURANT_CONFIG.contact.phoneHref}
                  className="hover:text-[#E8B85B] transition-colors"
                >
                  {RESTAURANT_CONFIG.contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="w-4 h-4 text-[#E8B85B] shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={RESTAURANT_CONFIG.contact.emailHref}
                  className="hover:text-[#E8B85B] transition-colors break-all"
                >
                  {RESTAURANT_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums">
                <Clock
                  className="w-4 h-4 text-[#E8B85B] shrink-0"
                  aria-hidden="true"
                />
                <span>{RESTAURANT_CONFIG.contact.openingHoursFull}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Demo Disclaimer */}
        <div className="mt-14 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FFF8F2]/58">
          <p>
            © {RESTAURANT_CONFIG.brand.copyrightYear}{' '}
            {RESTAURANT_CONFIG.brand.name}. All rights reserved.
          </p>
          <p className="text-[#F5DDA6]/75">
            {RESTAURANT_CONFIG.brand.demoDisclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import type { RestaurantDoc } from '../../types/database';
import { updateRestaurantFields } from '../../services/restaurantService';
import { ImageUploader } from '../components/ImageUploader';
import type { NotifyFn } from '../types';

interface RestaurantInfoViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  notify: NotifyFn;
}

export function RestaurantInfoView({
  restaurant,
  userId,
  notify,
}: RestaurantInfoViewProps) {
  const buildForm = (r: RestaurantDoc) => ({
    name: r.name || '',
    tagline: r.tagline || '',
    logoUrl: r.logoUrl || '',
    coverImageUrl: r.coverImageUrl || '',
    shortDescription: r.shortDescription || '',
    description: r.description || '',
    address: r.address || '',
    phone: r.phone || '',
    whatsapp: r.whatsapp || '',
    email: r.email || '',
    googleMapsUrl: r.googleMapsUrl || '',
    websiteDomain: r.websiteDomain || '',
    instagram: r.socialLinks?.instagram || '',
    facebook: r.socialLinks?.facebook || '',
    x: r.socialLinks?.x || '',
  });

  const [form, setForm] = useState(() => buildForm(restaurant));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(buildForm(restaurant));
  }, [restaurant]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notify('Restaurant name cannot be empty.', 'error');
      return;
    }

    setSaving(true);
    try {
      await updateRestaurantFields(
        restaurant.id,
        userId,
        {
          name: form.name,
          tagline: form.tagline,
          logoUrl: form.logoUrl,
          coverImageUrl: form.coverImageUrl,
          shortDescription: form.shortDescription,
          description: form.description,
          address: form.address,
          phone: form.phone,
          whatsapp: form.whatsapp,
          email: form.email,
          googleMapsUrl: form.googleMapsUrl,
          websiteDomain: form.websiteDomain,
          socialLinks: {
            instagram: form.instagram.trim(),
            facebook: form.facebook.trim(),
            x: form.x.trim(),
          },
        },
        {
          action: 'RESTAURANT_INFO_UPDATED',
          description: `Updated restaurant profile, contact details, and branding for "${form.name.trim()}".`,
        }
      );
      notify('Restaurant information saved', 'success', 'Changes are live on your public website.');
    } catch {
      notify('Could not save restaurant information', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Restaurant Information
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Manage brand identity, contact details, location link, and social channels
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setForm(buildForm(restaurant));
              notify('Changes reverted', 'info');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {/* Brand Identity & Media */}
      <div className="liquid-glass rounded-3xl p-6 space-y-5">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
          Brand Identity & Visuals
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ImageUploader
            restaurantId={restaurant.id}
            folder="branding"
            label="Restaurant Logo"
            value={form.logoUrl}
            onChange={(url) => setForm((f) => ({ ...f, logoUrl: url }))}
          />
          <ImageUploader
            restaurantId={restaurant.id}
            folder="branding"
            label="Hero Cover Image"
            value={form.coverImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, coverImageUrl: url }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Restaurant Name *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Tagline
            </label>
            <input
              type="text"
              maxLength={160}
              value={form.tagline}
              onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              placeholder="Good Food. Great Moments."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
            Short Description (Hero & Footer)
          </label>
          <input
            type="text"
            maxLength={300}
            value={form.shortDescription}
            onChange={(e) =>
              setForm((f) => ({ ...f, shortDescription: e.target.value }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
            Full Description (About Section)
          </label>
          <textarea
            rows={4}
            maxLength={1500}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 resize-none"
          />
        </div>
      </div>

      {/* Contact & Location */}
      <div className="liquid-glass rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
          Contact & Location
        </h3>
        <div>
          <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
            Full Address
          </label>
          <input
            type="text"
            maxLength={300}
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              maxLength={40}
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              WhatsApp Number
            </label>
            <input
              type="text"
              maxLength={40}
              value={form.whatsapp}
              onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              maxLength={200}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Google Maps Link
            </label>
            <input
              type="url"
              maxLength={500}
              value={form.googleMapsUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, googleMapsUrl: e.target.value }))
              }
              placeholder="https://maps.google.com/?q=..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Website Domain
            </label>
            <input
              type="text"
              maxLength={200}
              value={form.websiteDomain}
              onChange={(e) =>
                setForm((f) => ({ ...f, websiteDomain: e.target.value }))
              }
              placeholder="demoresto.example"
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="liquid-glass rounded-3xl p-6 space-y-4">
        <h3 className="text-base font-bold text-neutral-900 dark:text-white">
          Social Media Links
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagram}
              onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))}
              placeholder="https://instagram.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Facebook URL
            </label>
            <input
              type="url"
              value={form.facebook}
              onChange={(e) => setForm((f) => ({ ...f, facebook: e.target.value }))}
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              X / Twitter URL
            </label>
            <input
              type="url"
              value={form.x}
              onChange={(e) => setForm((f) => ({ ...f, x: e.target.value }))}
              placeholder="https://x.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
            />
          </div>
        </div>
      </div>
    </form>
  );
}

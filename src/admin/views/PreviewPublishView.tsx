import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type { RestaurantDoc } from '../../types/database';
import { setRestaurantPublishedState } from '../../services/restaurantService';
import type { NotifyFn } from '../types';

interface PreviewPublishViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  onOpenPublicSite: () => void;
  notify: NotifyFn;
}

export function PreviewPublishView({
  restaurant,
  userId,
  onOpenPublicSite,
  notify,
}: PreviewPublishViewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop'
  );
  const [toggling, setToggling] = useState(false);
  const [frameKey, setFrameKey] = useState(0);

  const handleTogglePublish = async () => {
    const nextState = !restaurant.isPublished;
    setToggling(true);
    try {
      await setRestaurantPublishedState(restaurant.id, userId, nextState);
      setFrameKey((k) => k + 1);
      notify(
        nextState ? 'Website published live' : 'Website switched to draft mode',
        'success',
        nextState
          ? 'Public visitors now see your live Supabase menu, gallery, and promotions.'
          : 'Public Supabase visibility paused via Row Level Security.'
      );
    } catch {
      notify('Could not update publication status', 'error');
    } finally {
      setToggling(false);
    }
  };

  const frameWidth =
    viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-[390px] max-w-full';

  const previewUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/#top` : '/';

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Website Preview & Publishing
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Inspect your live storefront across devices and control public Supabase visibility
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenPublicSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
            Open Public Website
          </button>

          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={toggling}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60 cursor-pointer ${
              restaurant.isPublished
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-[#1B4332] hover:bg-[#143326]'
            }`}
          >
            {toggling ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            {restaurant.isPublished ? 'Unpublish Website' : 'Publish Website'}
          </button>
        </div>
      </div>

      {/* Status & Viewport Controls */}
      <div className="liquid-glass rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              restaurant.isPublished ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span className="text-sm font-semibold text-neutral-900 dark:text-white">
            Status: {restaurant.isPublished ? 'Live & Published' : 'Draft Mode (Unpublished)'}
          </span>
          {restaurant.isPublished && (
            <span className="hidden md:inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Real-time sync active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-black/5 dark:bg-white/10 p-1">
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setViewport(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    viewport === opt.id
                      ? 'bg-white dark:bg-[#1B4332] text-neutral-900 dark:text-white shadow-sm'
                      : 'text-neutral-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setFrameKey((k) => k + 1)}
            aria-label="Reload preview"
            className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Preview Frame */}
      <div className="liquid-glass rounded-3xl p-4 sm:p-6 overflow-x-auto">
        <div
          className={`mx-auto rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/15 bg-white shadow-xl transition-all duration-300 ${frameWidth}`}
        >
          <div className="h-8 bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-white/10 px-3 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-[11px] text-neutral-400 truncate">
              {restaurant.websiteDomain || previewUrl}
            </span>
          </div>
          <iframe
            key={frameKey}
            title={`${restaurant.name} Live Preview`}
            src={previewUrl}
            className="w-full h-[640px] border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Clock, Copy, Loader2, Save } from 'lucide-react';
import {
  DAY_KEYS,
  DAY_LABELS,
  type DayKey,
  type RestaurantDoc,
  type WeeklyOpeningHours,
} from '../../types/database';
import {
  createDefaultOpeningHours,
  formatOpeningHoursSummary,
  updateRestaurantFields,
} from '../../services/restaurantService';
import type { NotifyFn } from '../types';

interface OpeningHoursViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  notify: NotifyFn;
}

export function OpeningHoursView({
  restaurant,
  userId,
  notify,
}: OpeningHoursViewProps) {
  const [hours, setHours] = useState<WeeklyOpeningHours>(
    () => restaurant.openingHours || createDefaultOpeningHours()
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (restaurant.openingHours) {
      setHours(restaurant.openingHours);
    }
  }, [restaurant.openingHours]);

  const updateDay = (
    day: DayKey,
    patch: Partial<WeeklyOpeningHours[DayKey]>
  ) => {
    setHours((prev) => ({
      ...prev,
      [day]: { ...prev[day], ...patch },
    }));
  };

  const copyMondayToAll = () => {
    const mon = hours.monday;
    const next = { ...hours };
    DAY_KEYS.forEach((d) => {
      next[d] = { ...mon };
    });
    setHours(next);
    notify('Copied Monday hours to all days', 'info');
  };

  const copyMondayToWeekdays = () => {
    const mon = hours.monday;
    const weekdays: DayKey[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const next = { ...hours };
    weekdays.forEach((d) => {
      next[d] = { ...mon };
    });
    setHours(next);
    notify('Copied Monday hours to Monday–Friday', 'info');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateRestaurantFields(
        restaurant.id,
        userId,
        { openingHours: hours },
        {
          action: 'OPENING_HOURS_UPDATED',
          description: `Updated weekly opening hours (${formatOpeningHoursSummary(hours)}).`,
        }
      );
      notify('Opening hours saved', 'success', 'Live schedule updated on the public site.');
    } catch {
      notify('Could not save opening hours', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Opening Hours
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Configure daily dining hours and closed days synced live to your website
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Schedule
        </button>
      </div>

      {/* Live Preview & Quick Copy Helpers */}
      <div className="liquid-glass rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Public Website Summary
            </p>
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              {formatOpeningHoursSummary(hours)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyMondayToWeekdays}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/10 dark:hover:bg-white/15 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Mon → Weekdays
          </button>
          <button
            type="button"
            onClick={copyMondayToAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-xs font-semibold text-[#1B4332] dark:text-[#95D5B2] hover:bg-[#1B4332]/20 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Mon → All 7 Days
          </button>
        </div>
      </div>

      {/* Weekly Schedule Table */}
      <div className="liquid-glass rounded-3xl divide-y divide-neutral-200/70 dark:divide-white/10 overflow-hidden">
        {DAY_KEYS.map((day) => {
          const slot = hours[day];
          return (
            <div
              key={day}
              className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center justify-between sm:w-44">
                <span className="text-sm font-bold text-neutral-900 dark:text-white">
                  {DAY_LABELS[day]}
                </span>
                <label className="sm:hidden inline-flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.closed}
                    onChange={(e) => updateDay(day, { closed: e.target.checked })}
                    className="w-4 h-4 accent-[#1B4332]"
                  />
                  Closed
                </label>
              </div>

              <div className="flex items-center gap-3 flex-1 sm:justify-center">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-neutral-500">Open</label>
                  <input
                    type="time"
                    disabled={slot.closed}
                    value={slot.open}
                    onChange={(e) => updateDay(day, { open: e.target.value })}
                    className="px-3 py-1.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 disabled:opacity-40"
                  />
                </div>
                <span className="text-neutral-400 text-xs">to</span>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-neutral-500">Close</label>
                  <input
                    type="time"
                    disabled={slot.closed}
                    value={slot.close}
                    onChange={(e) => updateDay(day, { close: e.target.value })}
                    className="px-3 py-1.5 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 disabled:opacity-40"
                  />
                </div>
              </div>

              <div className="hidden sm:flex items-center justify-end w-32">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slot.closed}
                    onChange={(e) => updateDay(day, { closed: e.target.checked })}
                    className="w-4 h-4 accent-[#1B4332]"
                  />
                  Closed
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

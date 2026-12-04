import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Edit3,
  Loader2,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import type { PromotionDoc, RestaurantDoc } from '../../types/database';
import {
  createPromotion,
  deletePromotion,
  updatePromotion,
} from '../../services/restaurantService';
import { ImageUploader } from '../components/ImageUploader';
import { ConfirmModal } from '../components/ConfirmModal';
import type { NotifyFn } from '../types';

interface PromotionsViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  promotions: PromotionDoc[];
  notify: NotifyFn;
}

interface PromoFormState {
  id?: string;
  title: string;
  description: string;
  discountText: string;
  bannerUrl: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export function PromotionsView({
  restaurant,
  userId,
  promotions,
  notify,
}: PromotionsViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PromoFormState>({
    title: '',
    description: '',
    discountText: '',
    bannerUrl: '',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: '',
    isActive: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<PromotionDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setForm({
      title: '',
      description: '',
      discountText: '',
      bannerUrl: '',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (promo: PromotionDoc) => {
    setForm({
      id: promo.id,
      title: promo.title,
      description: promo.description,
      discountText: promo.discountText || '',
      bannerUrl: promo.bannerUrl || '',
      startDate: promo.startDate || '',
      endDate: promo.endDate || '',
      isActive: promo.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      notify('Promotion title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (form.id) {
        await updatePromotion({
          restaurantId: restaurant.id,
          userId,
          promotionId: form.id,
          patch: {
            title: form.title,
            description: form.description,
            discountText: form.discountText,
            bannerUrl: form.bannerUrl,
            startDate: form.startDate,
            endDate: form.endDate,
            isActive: form.isActive,
          },
        });
        notify('Promotion updated', 'success');
      } else {
        await createPromotion({
          restaurantId: restaurant.id,
          userId,
          title: form.title,
          description: form.description,
          discountText: form.discountText,
          bannerUrl: form.bannerUrl,
          startDate: form.startDate,
          endDate: form.endDate,
          isActive: form.isActive,
        });
        notify('Promotion created', 'success', 'Active offers appear live on your public website.');
      }
      setModalOpen(false);
    } catch {
      notify('Could not save promotion', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (promo: PromotionDoc) => {
    try {
      await updatePromotion({
        restaurantId: restaurant.id,
        userId,
        promotionId: promo.id,
        patch: { isActive: !promo.isActive, title: promo.title },
      });
      notify(
        !promo.isActive ? 'Promotion activated' : 'Promotion paused',
        'success'
      );
    } catch {
      notify('Failed to update promotion status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePromotion({
        restaurantId: restaurant.id,
        userId,
        promotionId: deleteTarget.id,
        title: deleteTarget.title,
      });
      notify('Promotion deleted', 'success');
      setDeleteTarget(null);
    } catch {
      notify('Could not delete promotion', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Offers & Promotions
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Create seasonal specials and dining offers displayed live on your website
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Promotion
        </button>
      </div>

      {promotions.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <Tag className="w-10 h-10 text-[#1B4332] dark:text-[#74C69D] mx-auto mb-3" />
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            No promotions yet
          </h3>
          <p className="text-xs text-neutral-500 mt-1 mb-4">
            Highlight weekend combos, festive menus, or complimentary dessert offers.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-sm font-semibold cursor-pointer"
          >
            Create First Promotion
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promotions.map((promo) => (
            <div
              key={promo.id}
              className="liquid-glass rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              {promo.bannerUrl && (
                <div className="h-36 w-full overflow-hidden bg-neutral-100 dark:bg-white/5">
                  <img
                    src={promo.bannerUrl}
                    alt={promo.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {promo.discountText && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] text-xs font-semibold mb-2">
                          <Sparkles className="w-3 h-3" />
                          {promo.discountText}
                        </span>
                      )}
                      <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                        {promo.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggle(promo)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                        promo.isActive
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {promo.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                    {promo.description}
                  </p>

                  {(promo.startDate || promo.endDate) && (
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-neutral-400">
                      <Calendar className="w-3.5 h-3.5" />
                      {promo.startDate || 'Now'} → {promo.endDate || 'Ongoing'}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => openEdit(promo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(promo)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto liquid-glass rounded-3xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {form.id ? 'Edit Promotion' : 'New Promotion'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl text-neutral-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <ImageUploader
                  restaurantId={restaurant.id}
                  folder="promotions"
                  label="Banner Image (Optional)"
                  value={form.bannerUrl}
                  onChange={(url) => setForm((f) => ({ ...f, bannerUrl: url }))}
                  aspectClass="h-32"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={form.title}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, title: e.target.value }))
                      }
                      placeholder="Weekend Family Special"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Offer Badge / Discount Text
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.discountText}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, discountText: e.target.value }))
                      }
                      placeholder="20% OFF / Free Dessert"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Offer Details
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Describe terms and highlights of the promotion..."
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, startDate: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, endDate: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isActive: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#1B4332]"
                  />
                  Show promotion on public website
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Promotion
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Promotion?"
        description={`Remove "${deleteTarget?.title || ''}" permanently from your restaurant offers?`}
        confirmLabel="Delete Promotion"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

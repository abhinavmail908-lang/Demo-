import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Edit3,
  Loader2,
  MessageSquareQuote,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { RestaurantDoc, ReviewDoc } from '../../types/database';
import {
  createReview,
  deleteReview,
  updateReview,
} from '../../services/restaurantService';
import { ConfirmModal } from '../components/ConfirmModal';
import type { NotifyFn } from '../types';

interface ReviewsViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  reviews: ReviewDoc[];
  notify: NotifyFn;
}

export function ReviewsView({
  restaurant,
  userId,
  reviews,
  notify,
}: ReviewsViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
    id?: string;
    author: string;
    visitContext: string;
    quote: string;
    rating: number;
    isPublished: boolean;
  }>({
    author: '',
    visitContext: '',
    quote: '',
    rating: 5,
    isPublished: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<ReviewDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setForm({
      author: '',
      visitContext: 'Dinner Guest',
      quote: '',
      rating: 5,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (rev: ReviewDoc) => {
    setForm({
      id: rev.id,
      author: rev.author,
      visitContext: rev.visitContext,
      quote: rev.quote,
      rating: rev.rating,
      isPublished: rev.isPublished,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.quote.trim()) {
      notify('Author name and quote are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await updateReview({
          restaurantId: restaurant.id,
          userId,
          reviewId: form.id,
          patch: {
            author: form.author,
            visitContext: form.visitContext,
            quote: form.quote,
            rating: form.rating,
            isPublished: form.isPublished,
          },
        });
        notify('Guest review updated', 'success');
      } else {
        await createReview({
          restaurantId: restaurant.id,
          userId,
          author: form.author,
          visitContext: form.visitContext,
          quote: form.quote,
          rating: form.rating,
          isPublished: form.isPublished,
        });
        notify('Guest review added', 'success');
      }
      setModalOpen(false);
    } catch {
      notify('Could not save review', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (rev: ReviewDoc) => {
    try {
      await updateReview({
        restaurantId: restaurant.id,
        userId,
        reviewId: rev.id,
        patch: { isPublished: !rev.isPublished },
      });
      notify(
        !rev.isPublished ? 'Review published to website' : 'Review hidden from website',
        'success'
      );
    } catch {
      notify('Failed to toggle review status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReview({
        restaurantId: restaurant.id,
        userId,
        reviewId: deleteTarget.id,
      });
      notify('Review removed', 'success');
      setDeleteTarget(null);
    } catch {
      notify('Could not delete review', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Guest Reviews
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Curate testimonials displayed on your public Testimonials section
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Review
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <MessageSquareQuote className="w-10 h-10 text-[#1B4332] dark:text-[#74C69D] mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-900 dark:text-white">
            No reviews stored yet
          </p>
          <p className="text-xs text-neutral-500 mt-1 mb-4">
            Add verified diner stories to showcase on the website.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-sm font-semibold cursor-pointer"
          >
            Add First Review
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-current' : 'text-neutral-300 dark:text-white/15'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(rev)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      rev.isPublished
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {rev.isPublished ? 'Published' : 'Hidden'}
                  </button>
                </div>

                <p className="text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed">
                  &ldquo;{rev.quote}&rdquo;
                </p>

                <div className="mt-3">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white">
                    {rev.author}
                  </p>
                  <p className="text-[11px] text-neutral-500">{rev.visitContext}</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-neutral-200/70 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => openEdit(rev)}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="p-1.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  aria-label="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
              className="relative z-10 w-full max-w-md liquid-glass rounded-3xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {form.id ? 'Edit Review' : 'Add Guest Review'}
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Guest Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.author}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, author: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Visit Context
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={form.visitContext}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, visitContext: e.target.value }))
                      }
                      placeholder="Family Dinner"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                    Star Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, rating: star }))}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= form.rating
                              ? 'text-amber-500 fill-current'
                              : 'text-neutral-300 dark:text-white/20'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Review Quote *
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={500}
                    value={form.quote}
                    onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 resize-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isPublished: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#1B4332]"
                  />
                  Publish review on public website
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
                    Save Review
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Guest Review?"
        description={`Remove the testimonial from ${deleteTarget?.author || 'this guest'}?`}
        confirmLabel="Delete Review"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

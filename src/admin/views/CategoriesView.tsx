import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  FolderKanban,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { CategoryDoc, MenuItemDoc, RestaurantDoc } from '../../types/database';
import {
  createCategory,
  deleteCategoryWithReassignment,
  reorderTableItems,
  updateCategory,
} from '../../services/restaurantService';
import { ConfirmModal } from '../components/ConfirmModal';
import type { NotifyFn } from '../types';

interface CategoriesViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  categories: CategoryDoc[];
  menuItems: MenuItemDoc[];
  notify: NotifyFn;
}

export function CategoriesView({
  restaurant,
  userId,
  categories,
  menuItems,
  notify,
}: CategoriesViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<{
    id?: string;
    name: string;
    description: string;
    isActive: boolean;
  }>({ name: '', description: '', isActive: true });

  const [deleteTarget, setDeleteTarget] = useState<CategoryDoc | null>(null);
  const [reassignId, setReassignId] = useState('');
  const [deleting, setDeleting] = useState(false);

  const itemsByCategory = useMemo(() => {
    const map = new Map<string, MenuItemDoc[]>();
    menuItems.forEach((item) => {
      const list = map.get(item.categoryId) || [];
      list.push(item);
      map.set(item.categoryId, list);
    });
    return map;
  }, [menuItems]);

  const openCreate = () => {
    setForm({ name: '', description: '', isActive: true });
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryDoc) => {
    setForm({
      id: cat.id,
      name: cat.name,
      description: cat.description || '',
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const openDelete = (cat: CategoryDoc) => {
    const alternatives = categories.filter((c) => c.id !== cat.id);
    setReassignId(alternatives[0]?.id || '');
    setDeleteTarget(cat);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      notify('Category name is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (form.id) {
        await updateCategory({
          restaurantId: restaurant.id,
          userId,
          categoryId: form.id,
          patch: {
            name: form.name,
            description: form.description,
            isActive: form.isActive,
          },
        });
        notify('Category updated', 'success');
      } else {
        await createCategory({
          restaurantId: restaurant.id,
          userId,
          name: form.name,
          description: form.description,
          sortOrder: categories.length,
          isActive: form.isActive,
        });
        notify('Category created', 'success');
      }
      setModalOpen(false);
    } catch {
      notify('Could not save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: CategoryDoc) => {
    try {
      await updateCategory({
        restaurantId: restaurant.id,
        userId,
        categoryId: cat.id,
        patch: { isActive: !cat.isActive, name: cat.name },
      });
      notify(
        !cat.isActive ? `"${cat.name}" enabled` : `"${cat.name}" hidden from public menu`,
        'success'
      );
    } catch {
      notify('Failed to update category status', 'error');
    }
  };

  const handleMove = async (catId: string, dir: -1 | 1) => {
    const idx = categories.findIndex((c) => c.id === catId);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= categories.length) return;
    const list = [...categories];
    const [moved] = list.splice(idx, 1);
    list.splice(target, 0, moved);
    try {
      await reorderTableItems({
        restaurantId: restaurant.id,
        table: 'categories',
        orderedIds: list.map((c) => c.id),
      });
      notify('Category order saved', 'info');
    } catch {
      notify('Could not reorder categories', 'error');
    }
  };

  const affectedItems = deleteTarget ? itemsByCategory.get(deleteTarget.id) || [] : [];
  const otherCategories = deleteTarget
    ? categories.filter((c) => c.id !== deleteTarget.id)
    : [];

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (affectedItems.length > 0 && !reassignId) {
      notify(
        'Please create another category before deleting one that contains dishes.',
        'error'
      );
      return;
    }

    setDeleting(true);
    try {
      await deleteCategoryWithReassignment({
        restaurantId: restaurant.id,
        userId,
        categoryId: deleteTarget.id,
        categoryName: deleteTarget.name,
        reassignToCategoryId: affectedItems.length > 0 ? reassignId : undefined,
        affectedItemIds: affectedItems.map((i) => i.id),
      });
      notify(
        'Category deleted',
        'success',
        affectedItems.length > 0
          ? `${affectedItems.length} dish(es) reassigned safely.`
          : undefined
      );
      setDeleteTarget(null);
    } catch {
      notify('Could not delete category', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Menu Categories
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Organize menu tabs, reorder display priority, and manage visibility
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <FolderKanban className="w-10 h-10 text-[#1B4332] dark:text-[#74C69D] mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-800 dark:text-white">
            No categories yet
          </p>
          <p className="text-xs text-neutral-500 mt-1 mb-4">
            Create categories like Starters, Main Course, Café, and Desserts.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#1B4332] text-white text-sm font-semibold cursor-pointer"
          >
            Create First Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat, index) => {
            const count = (itemsByCategory.get(cat.id) || []).length;
            return (
              <div
                key={cat.id}
                className="liquid-glass rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold tabular-nums text-neutral-400">
                        #{index + 1}
                      </span>
                      <h3 className="text-base font-bold text-neutral-900 dark:text-white truncate">
                        {cat.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded-lg bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] text-xs font-semibold tabular-nums">
                        {count} {count === 1 ? 'dish' : 'dishes'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1.5 leading-relaxed">
                      {cat.description || 'No description added.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                      cat.isActive
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {cat.isActive ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-neutral-200/70 dark:border-white/10">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(cat.id, -1)}
                      className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === categories.length - 1}
                      onClick={() => handleMove(cat.id, 1)}
                      className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openDelete(cat)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Category Modal */}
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
                  {form.id ? 'Edit Category' : 'Create Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Signature Starters"
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Small plates and warm beginnings crafted fresh..."
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 resize-none"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, isActive: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#1B4332] rounded"
                  />
                  Show this category on the public menu
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-200/70 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Protected Delete Modal with Reassignment */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name || ''}"?`}
        description={
          affectedItems.length > 0
            ? `This category currently contains ${affectedItems.length} menu item(s). Choose a category below to safely reassign those dishes before deletion.`
            : 'This category has no menu items attached and can be safely removed.'
        }
        confirmLabel={
          affectedItems.length > 0 ? 'Reassign & Delete' : 'Delete Category'
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      >
        {affectedItems.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Move {affectedItems.length} dish(es) to:
            </label>
            {otherCategories.length > 0 ? (
              <select
                value={reassignId}
                onChange={(e) => setReassignId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-[#18221D] border border-neutral-200 dark:border-white/10"
              >
                {otherCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-red-600 dark:text-red-400">
                Create at least one other category first so your dishes can be reassigned.
              </p>
            )}
          </div>
        )}
      </ConfirmModal>
    </div>
  );
}

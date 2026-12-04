import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import type { CategoryDoc, MenuItemDoc, RestaurantDoc } from '../../types/database';
import {
  createMenuItem,
  deleteMenuItem,
  reorderTableItems,
  updateMenuItem,
} from '../../services/restaurantService';
import { ImageUploader } from '../components/ImageUploader';
import { ConfirmModal } from '../components/ConfirmModal';
import type { NotifyFn } from '../types';

interface MenuManagementViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  menuItems: MenuItemDoc[];
  categories: CategoryDoc[];
  globalSearch: string;
  notify: NotifyFn;
}

interface MenuFormState {
  id?: string;
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
}

const PAGE_SIZE = 10;

export function MenuManagementView({
  restaurant,
  userId,
  menuItems,
  categories,
  globalSearch,
  notify,
}: MenuManagementViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'available' | 'unavailable'
  >('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<MenuFormState>({
    name: '',
    description: '',
    price: '',
    categoryId: categories[0]?.id || '',
    imageUrl: '',
    isAvailable: true,
    isFeatured: false,
  });

  const [deleteTarget, setDeleteTarget] = useState<MenuItemDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) {
        return false;
      }
      if (availabilityFilter === 'available' && !item.isAvailable) return false;
      if (availabilityFilter === 'unavailable' && item.isAvailable) return false;
      if (effectiveQuery) {
        const hay = `${item.name} ${item.description} ${categoryMap.get(item.categoryId) || ''}`.toLowerCase();
        if (!hay.includes(effectiveQuery)) return false;
      }
      return true;
    });
  }, [menuItems, categoryFilter, availabilityFilter, effectiveQuery, categoryMap]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openCreateModal = () => {
    setForm({
      name: '',
      description: '',
      price: '',
      categoryId: categories[0]?.id || '',
      imageUrl: '',
      isAvailable: true,
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItemDoc) => {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description,
      price: String(item.price),
      categoryId: item.categoryId || categories[0]?.id || '',
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(form.price);
    if (!form.name.trim()) {
      notify('Dish name is required.', 'error');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      notify('Please enter a valid price in INR.', 'error');
      return;
    }
    if (!form.categoryId) {
      notify('Please select a category first.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (form.id) {
        await updateMenuItem({
          restaurantId: restaurant.id,
          userId,
          itemId: form.id,
          patch: {
            name: form.name,
            description: form.description,
            price: numericPrice,
            categoryId: form.categoryId,
            imageUrl: form.imageUrl,
            isAvailable: form.isAvailable,
            isFeatured: form.isFeatured,
          },
          logNote: `Updated menu item "${form.name.trim()}" (₹${numericPrice}).`,
        });
        notify('Menu item updated', 'success', `"${form.name.trim()}" synced to Supabase.`);
      } else {
        await createMenuItem({
          restaurantId: restaurant.id,
          userId,
          name: form.name,
          description: form.description,
          price: numericPrice,
          categoryId: form.categoryId,
          imageUrl: form.imageUrl,
          isAvailable: form.isAvailable,
          isFeatured: form.isFeatured,
          sortOrder: menuItems.length,
        });
        notify('Menu item created', 'success', `"${form.name.trim()}" added to live menu.`);
      }
      setModalOpen(false);
    } catch (err) {
      notify(
        'Could not save menu item',
        'error',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    item: MenuItemDoc,
    field: 'isAvailable' | 'isFeatured'
  ) => {
    const nextVal = !item[field];
    try {
      await updateMenuItem({
        restaurantId: restaurant.id,
        userId,
        itemId: item.id,
        patch: { [field]: nextVal },
        logNote:
          field === 'isAvailable'
            ? `Marked "${item.name}" as ${nextVal ? 'Available' : 'Unavailable'}.`
            : `${nextVal ? 'Featured' : 'Unfeatured'} "${item.name}".`,
      });
      notify(
        field === 'isAvailable'
          ? nextVal
            ? `"${item.name}" is now available`
            : `"${item.name}" marked unavailable`
          : nextVal
            ? `"${item.name}" marked as featured`
            : `Removed "${item.name}" from featured`,
        'success'
      );
    } catch {
      notify('Update failed', 'error');
    }
  };

  const handleMove = async (itemId: string, direction: -1 | 1) => {
    const idx = menuItems.findIndex((i) => i.id === itemId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= menuItems.length) return;
    const copy = [...menuItems];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    try {
      await reorderTableItems({
        restaurantId: restaurant.id,
        table: 'menu_items',
        orderedIds: copy.map((i) => i.id),
      });
      notify('Menu order updated', 'info');
    } catch {
      notify('Could not reorder menu items', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMenuItem({
        restaurantId: restaurant.id,
        userId,
        itemId: deleteTarget.id,
        itemName: deleteTarget.name,
      });
      notify('Menu item deleted', 'success', `"${deleteTarget.name}" removed.`);
      setDeleteTarget(null);
    } catch {
      notify('Could not delete menu item', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Menu Management
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            {menuItems.length} dishes synced with your public menu in real time
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold shadow-sm shadow-[#1B4332]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Menu Item
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="liquid-glass rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search dishes by name, description, or category..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10 text-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) => {
            setAvailabilityFilter(
              e.target.value as 'all' | 'available' | 'unavailable'
            );
            setPage(1);
          }}
          className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10 text-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
        >
          <option value="all">All Statuses</option>
          <option value="available">Available Only</option>
          <option value="unavailable">Unavailable Only</option>
        </select>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center mx-auto mb-3">
            <Utensils className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            No matching dishes found
          </h3>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
            Try clearing your filters or add a new item to your restaurant menu.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B4332] text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Menu Item
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block liquid-glass rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-200/80 dark:border-white/10 text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    <th className="py-3.5 px-5 font-semibold">Dish</th>
                    <th className="py-3.5 px-4 font-semibold">Category</th>
                    <th className="py-3.5 px-4 font-semibold">Price</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold">Featured</th>
                    <th className="py-3.5 px-4 font-semibold">Order</th>
                    <th className="py-3.5 px-5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/70 dark:divide-white/10 text-sm">
                  {pagedItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-white/50 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3.5 max-w-xs">
                          <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Utensils className="w-4 h-4 text-neutral-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-neutral-900 dark:text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-1">
                              {item.description || 'No description'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-neutral-600 dark:text-neutral-300">
                        {categoryMap.get(item.categoryId) || 'Uncategorized'}
                      </td>
                      <td className="py-3.5 px-4 font-semibold tabular-nums text-neutral-900 dark:text-white">
                        ₹{item.price}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(item, 'isAvailable')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            item.isAvailable
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                              : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-300/70'
                          }`}
                        >
                          {item.isAvailable ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleQuickToggle(item, 'isFeatured')}
                          aria-label="Toggle featured"
                          className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                            item.isFeatured
                              ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                              : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200'
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${item.isFeatured ? 'fill-current' : ''}`}
                          />
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMove(item.id, -1)}
                            aria-label="Move up"
                            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(item.id, 1)}
                            aria-label="Move down"
                            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {pagedItems.map((item) => (
              <div key={item.id} className="liquid-glass rounded-2xl p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-xl bg-neutral-100 dark:bg-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Utensils className="w-5 h-5 text-neutral-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm text-neutral-900 dark:text-white">
                        {item.name}
                      </h4>
                      <span className="font-bold text-sm tabular-nums text-[#1B4332] dark:text-[#74C69D]">
                        ₹{item.price}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {categoryMap.get(item.categoryId) || 'Uncategorized'}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200/70 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickToggle(item, 'isAvailable')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        item.isAvailable
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-neutral-200/80 dark:bg-white/10 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickToggle(item, 'isFeatured')}
                      className={`p-1.5 rounded-lg cursor-pointer ${
                        item.isFeatured
                          ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                          : 'text-neutral-400'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${item.isFeatured ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-medium cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-xl text-red-600 dark:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1 text-xs text-neutral-500">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredItems.length)} of{' '}
                {filteredItems.length} dishes
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-xl liquid-glass disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="font-semibold">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-xl liquid-glass disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Dish Modal */}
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
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto liquid-glass rounded-3xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {form.id ? 'Edit Menu Item' : 'Add Menu Item'}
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
                <ImageUploader
                  restaurantId={restaurant.id}
                  folder="menu"
                  label="Dish Photo"
                  value={form.imageUrl}
                  onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Creamy Alfredo Pasta"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                      Price (INR ₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={100000}
                      step="1"
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                      placeholder="249"
                      className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Rich pasta tossed in velvety garlic cream sauce and toasted herbs..."
                    className="w-full px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40 resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isAvailable}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isAvailable: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#1B4332] rounded"
                    />
                    Available on menu
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, isFeatured: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#1B4332] rounded"
                    />
                    Mark as Chef&apos;s Signature / Featured
                  </label>
                </div>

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
                    {form.id ? 'Save Changes' : 'Create Dish'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Menu Item?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name || ''}" from Supabase and your live menu?`}
        confirmLabel="Delete Item"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

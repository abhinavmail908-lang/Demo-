import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  GalleryCategory,
  GalleryImageDoc,
  RestaurantDoc,
} from '../../types/database';
import {
  createGalleryImage,
  deleteGalleryImageDoc,
  reorderTableItems,
  setCoverImageFromGallery,
} from '../../services/restaurantService';
import {
  deleteRestaurantStorageFile,
  uploadRestaurantImage,
  validateImageFile,
} from '../../services/storageService';
import { ConfirmModal } from '../components/ConfirmModal';
import type { NotifyFn } from '../types';

interface GalleryViewProps {
  restaurant: RestaurantDoc;
  userId: string;
  gallery: GalleryImageDoc[];
  notify: NotifyFn;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Ambience',
  'Culinary',
  'Desserts',
  'Dining',
];

export function GalleryView({
  restaurant,
  userId,
  gallery,
  notify,
}: GalleryViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [showUrlForm, setShowUrlForm] = useState(false);
  const [urlForm, setUrlForm] = useState({
    imageUrl: '',
    title: '',
    caption: '',
    category: 'Ambience' as GalleryCategory,
  });
  const [savingUrl, setSavingUrl] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<GalleryImageDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const validFiles: File[] = [];
    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        notify(`Skipped ${file.name}`, 'error', err);
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    setUploadingCount(validFiles.length);
    let completed = 0;

    for (const file of validFiles) {
      try {
        const res = await uploadRestaurantImage({
          restaurantId: restaurant.id,
          folder: 'gallery',
          file,
          onProgress: (pct) => {
            const overall = Math.round(
              ((completed + pct / 100) / validFiles.length) * 100
            );
            setUploadProgress(overall);
          },
        });
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        await createGalleryImage({
          restaurantId: restaurant.id,
          userId,
          imageUrl: res.downloadUrl,
          storagePath: res.storagePath,
          title: cleanTitle || 'Restaurant Moment',
          category: 'Ambience',
          caption: `${restaurant.name} gallery photo`,
          sortOrder: gallery.length + completed,
        });
        completed += 1;
      } catch (err) {
        notify(
          `Upload failed for ${file.name}`,
          'error',
          err instanceof Error ? err.message : undefined
        );
      }
    }

    setUploadingCount(0);
    setUploadProgress(0);
    if (completed > 0) {
      notify(
        `Uploaded ${completed} photo${completed === 1 ? '' : 's'}`,
        'success',
        'Gallery updated in real time.'
      );
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      void uploadFiles(e.dataTransfer.files);
    }
  };

  const handleAddByUrl = async (e: FormEvent) => {
    e.preventDefault();
    if (!urlForm.imageUrl.trim()) return;
    setSavingUrl(true);
    try {
      await createGalleryImage({
        restaurantId: restaurant.id,
        userId,
        imageUrl: urlForm.imageUrl.trim(),
        storagePath: '',
        title: urlForm.title.trim() || 'Restaurant Photo',
        category: urlForm.category,
        caption: urlForm.caption.trim(),
        sortOrder: gallery.length,
      });
      setUrlForm({
        imageUrl: '',
        title: '',
        caption: '',
        category: 'Ambience',
      });
      setShowUrlForm(false);
      notify('Gallery photo added', 'success');
    } catch {
      notify('Could not add gallery photo', 'error');
    } finally {
      setSavingUrl(false);
    }
  };

  const handleSetCover = async (item: GalleryImageDoc) => {
    try {
      await setCoverImageFromGallery({
        restaurantId: restaurant.id,
        userId,
        imageId: item.id,
        imageUrl: item.imageUrl,
      });
      notify('Hero cover image updated', 'success', 'Live homepage banner synced.');
    } catch {
      notify('Could not set cover image', 'error');
    }
  };

  const handleMove = async (id: string, dir: -1 | 1) => {
    const idx = gallery.findIndex((g) => g.id === id);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= gallery.length) return;
    const copy = [...gallery];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    try {
      await reorderTableItems({
        restaurantId: restaurant.id,
        table: 'gallery',
        orderedIds: copy.map((g) => g.id),
      });
      notify('Gallery order updated', 'info');
    } catch {
      notify('Could not reorder gallery', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGalleryImageDoc({
        restaurantId: restaurant.id,
        userId,
        imageId: deleteTarget.id,
        title: deleteTarget.title,
      });
      if (deleteTarget.storagePath) {
        await deleteRestaurantStorageFile(deleteTarget.storagePath);
      }
      notify('Photo deleted', 'success');
      setDeleteTarget(null);
    } catch {
      notify('Could not delete gallery photo', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Gallery Management
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
            Upload photos to Supabase Storage, reorder showcase items, or set the hero cover
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUrlForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl liquid-glass text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
        >
          <Link2 className="w-4 h-4 text-[#1B4332] dark:text-[#74C69D]" />
          {showUrlForm ? 'Close URL Form' : 'Add by Image URL'}
        </button>
      </div>

      {/* Multi-file Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`liquid-glass rounded-3xl p-7 border-2 border-dashed text-center transition-all ${
          dragging
            ? 'border-[#1B4332] bg-[#1B4332]/5'
            : 'border-neutral-300/70 dark:border-white/15'
        }`}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center mx-auto mb-3">
          {uploadingCount > 0 ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <UploadCloud className="w-6 h-6" />
          )}
        </div>

        {uploadingCount > 0 ? (
          <div className="max-w-xs mx-auto space-y-2">
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              Uploading {uploadingCount} image{uploadingCount === 1 ? '' : 's'}...{' '}
              {uploadProgress}%
            </p>
            <div className="h-2 rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#1B4332] dark:bg-[#74C69D] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm font-semibold text-neutral-900 dark:text-white">
              Drag & drop restaurant photos here, or browse files
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 mb-4">
              Supports multiple JPEG, PNG, WebP, or AVIF images (auto-compressed · max 5 MB each)
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Select Images
            </button>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void uploadFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />
      </div>

      {/* Optional Add via Image URL */}
      {showUrlForm && (
        <form
          onSubmit={handleAddByUrl}
          className="liquid-glass rounded-3xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3.5"
        >
          <input
            type="url"
            required
            placeholder="https://example.com/photo.jpg"
            value={urlForm.imageUrl}
            onChange={(e) => setUrlForm((f) => ({ ...f, imageUrl: e.target.value }))}
            className="md:col-span-2 px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
          />
          <input
            type="text"
            placeholder="Photo title"
            value={urlForm.title}
            onChange={(e) => setUrlForm((f) => ({ ...f, title: e.target.value }))}
            className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
          />
          <select
            value={urlForm.category}
            onChange={(e) =>
              setUrlForm((f) => ({
                ...f,
                category: e.target.value as GalleryCategory,
              }))
            }
            className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10"
          >
            {GALLERY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Short caption"
            value={urlForm.caption}
            onChange={(e) => setUrlForm((f) => ({ ...f, caption: e.target.value }))}
            className="md:col-span-3 px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
          />
          <button
            type="submit"
            disabled={savingUrl}
            className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {savingUrl && <Loader2 className="w-4 h-4 animate-spin" />}
            Add Photo
          </button>
        </form>
      )}

      {/* Gallery Grid */}
      {gallery.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center">
          <ImageIcon className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-neutral-800 dark:text-white">
            Your gallery is empty
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Upload ambience and food photos above to display them on your website.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((item, idx) => (
            <div
              key={item.id}
              className="liquid-glass rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-neutral-100 dark:bg-white/5 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title || 'Gallery photo'}
                  className="w-full h-full object-cover"
                />
                {item.isCover && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B4332] text-white text-[11px] font-semibold shadow-md">
                    <Sparkles className="w-3 h-3 text-emerald-300" />
                    Hero Cover
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                      {item.title || `Photo ${idx + 1}`}
                    </h4>
                    <span className="text-[11px] font-medium text-neutral-400">
                      {item.category || 'Ambience'}
                    </span>
                  </div>
                  {item.caption && (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 mt-1">
                      {item.caption}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-neutral-200/70 dark:border-white/10">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(item.id, -1)}
                      className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move earlier"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === gallery.length - 1}
                      onClick={() => handleMove(item.id, 1)}
                      className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-neutral-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move later"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1.5">
                    {!item.isCover && (
                      <button
                        type="button"
                        onClick={() => handleSetCover(item)}
                        className="px-2.5 py-1.5 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] text-xs font-semibold hover:bg-[#1B4332]/20 cursor-pointer"
                      >
                        Set Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Gallery Photo?"
        description="This removes the photo from Supabase PostgreSQL and deletes the uploaded file from Supabase Storage if hosted there."
        confirmLabel="Delete Photo"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

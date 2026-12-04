import { useRef, useState, type DragEvent } from 'react';
import { ImagePlus, Link2, Loader2, Trash2, UploadCloud } from 'lucide-react';
import {
  uploadRestaurantImage,
  validateImageFile,
  type MediaFolder,
} from '../../services/storageService';

interface ImageUploaderProps {
  restaurantId: string;
  folder: MediaFolder;
  value: string;
  onChange: (url: string, storagePath?: string) => void;
  label?: string;
  aspectClass?: string;
}

export function ImageUploader({
  restaurantId,
  folder,
  value,
  onChange,
  label = 'Photo',
  aspectClass = 'h-36',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlField, setShowUrlField] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    const validationErr = validateImageFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setUploading(true);
    setProgress(5);
    try {
      const result = await uploadRestaurantImage({
        restaurantId,
        folder,
        file,
        onProgress: setProgress,
      });
      onChange(result.downloadUrl, result.storagePath);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. You can also paste an image URL.'
      );
      setShowUrlField(true);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
          {label}
        </span>
        <button
          type="button"
          onClick={() => setShowUrlField((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1B4332] dark:text-[#74C69D] hover:underline cursor-pointer"
        >
          <Link2 className="w-3 h-3" />
          {showUrlField ? 'Hide URL input' : 'Use image URL'}
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative rounded-2xl border-2 border-dashed transition-all overflow-hidden ${aspectClass} ${
          dragging
            ? 'border-[#1B4332] bg-[#1B4332]/5'
            : 'border-neutral-200 dark:border-white/15 bg-neutral-50/70 dark:bg-white/[0.03]'
        }`}
      >
        {value ? (
          <div className="relative w-full h-full group">
            <img
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white text-neutral-900 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange('', '')}
                className="p-1.5 rounded-xl bg-red-600 text-white cursor-pointer"
                aria-label="Remove image"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-4 text-center cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] flex items-center justify-center">
              <ImagePlus className="w-4 h-4" />
            </div>
            <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Drag & drop or click to upload
            </p>
            <p className="text-[11px] text-neutral-400">
              JPEG, PNG, WebP or AVIF · Max 5 MB
            </p>
          </button>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-white/85 dark:bg-neutral-950/85 backdrop-blur-sm flex flex-col items-center justify-center gap-2 px-6">
            <Loader2 className="w-5 h-5 animate-spin text-[#1B4332] dark:text-[#74C69D]" />
            <div className="w-full max-w-[180px] h-1.5 bg-neutral-200 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B4332] dark:bg-[#74C69D] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-300">
              Uploading {progress}%
            </span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void handleFile(file);
            }
            e.target.value = '';
          }}
        />
      </div>

      {showUrlField && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value, '')}
          placeholder="https://example.com/photo.jpg"
          className="w-full px-3 py-2 rounded-xl text-xs bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/40"
        />
      )}

      {error && (
        <p className="text-[11px] text-red-600 dark:text-red-400 leading-relaxed">
          {error}
        </p>
      )}
    </div>
  );
}

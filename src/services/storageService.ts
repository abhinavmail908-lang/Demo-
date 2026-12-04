import { DEFAULT_STORAGE_BUCKET, requireSupabase } from '../lib/supabase';

export type MediaFolder = 'menu' | 'gallery' | 'branding' | 'promotions';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadResult {
  downloadUrl: string;
  storagePath: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Unsupported file format. Please upload a JPEG, PNG, WebP, or AVIF image.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Image exceeds the 5 MB limit. Please choose a smaller file.';
  }
  return null;
}

async function compressImageIfNeeded(file: File): Promise<Blob> {
  // Compress large JPEG/PNG/WebP images over 450 KB using an offscreen canvas
  if (file.size < 450 * 1024 || file.type === 'image/avif') {
    return file;
  }

  return new Promise<Blob>((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxWidth = 1600;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size < file.size) {
            resolve(blob);
          } else {
            resolve(file);
          }
        },
        outputMime,
        0.84
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
}

export async function uploadRestaurantImage(params: {
  restaurantId: string;
  folder: MediaFolder;
  file: File;
  onProgress?: (percent: number) => void;
}): Promise<UploadResult> {
  const validationError = validateImageFile(params.file);
  if (validationError) {
    throw new Error(validationError);
  }

  const client = requireSupabase();
  params.onProgress?.(15);

  const compressedBlob = await compressImageIfNeeded(params.file);
  params.onProgress?.(40);

  const safeName = sanitizeFileName(params.file.name || 'image.jpg');
  const storagePath = `restaurants/${params.restaurantId}/${params.folder}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await client.storage
    .from(DEFAULT_STORAGE_BUCKET)
    .upload(storagePath, compressedBlob, {
      contentType: compressedBlob.type || params.file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      uploadError.message.toLowerCase().includes('row-level security') ||
        uploadError.message.toLowerCase().includes('permission')
        ? 'Storage upload unauthorized. Ensure 002_storage_policies.sql has been executed in Supabase SQL Editor and your account has an admin role.'
        : `Image upload failed (${uploadError.message}). You can also paste a hosted image URL while configuring Supabase Storage.`
    );
  }

  params.onProgress?.(85);
  const { data } = client.storage
    .from(DEFAULT_STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  params.onProgress?.(100);
  return {
    downloadUrl: data.publicUrl,
    storagePath,
  };
}

export async function deleteRestaurantStorageFile(
  storagePath: string
): Promise<void> {
  if (!storagePath || !storagePath.startsWith('restaurants/')) return;
  try {
    const client = requireSupabase();
    await client.storage.from(DEFAULT_STORAGE_BUCKET).remove([storagePath]);
  } catch (error) {
    console.warn('Supabase storage delete skipped:', error);
  }
}

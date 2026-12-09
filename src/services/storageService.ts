import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { storage } from '../lib/firebase';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadResult {
  url: string;
  storagePath: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Unsupported image format. Please upload a JPG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image file exceeds the 5 MB size limit. Please choose a smaller image.';
  }
  return null;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
}

export async function uploadWeddingImage(
  weddingId: string,
  folder: 'cover' | 'gallery',
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const safeName = `${Date.now()}_${sanitizeFileName(file.name)}`;
  const storagePath = `weddings/${weddingId}/${folder}/${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise<UploadResult>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => {
        if (error.code === 'storage/unauthorized') {
          reject(
            new Error(
              'Permission denied uploading image. Ensure Firebase Storage is enabled and storage.rules are published.'
            )
          );
        } else if (error.code === 'storage/bucket-not-found' || error.code === 'storage/unknown') {
          reject(
            new Error(
              'Firebase Storage bucket could not be reached. Please enable Storage in the Firebase Console for this project.'
            )
          );
        } else {
          reject(new Error('Image upload failed. Please check your connection and try again.'));
        }
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, storagePath });
        } catch {
          reject(new Error('Upload succeeded, but retrieving the image URL failed.'));
        }
      }
    );
  });
}

export async function deleteStorageFile(storagePath: string): Promise<void> {
  if (!storagePath) return;
  try {
    const fileRef = ref(storage, storagePath);
    await deleteObject(fileRef);
  } catch (error) {
    // Ignore object-not-found during cleanup
    const code = (error as { code?: string })?.code;
    if (code !== 'storage/object-not-found') {
      console.warn('Could not delete old storage asset:', storagePath);
    }
  }
}

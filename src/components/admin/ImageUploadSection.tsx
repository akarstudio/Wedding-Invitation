import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload, AlertCircle } from 'lucide-react';
import {
  deleteStorageFile,
  uploadWeddingImage,
} from '../../services/storageService';

interface ImageUploadSectionProps {
  weddingId: string;
  coverImageUrl: string;
  coverImagePath: string;
  galleryImageUrls: string[];
  galleryImagePaths: string[];
  onChange: (updates: {
    coverImageUrl?: string;
    coverImagePath?: string;
    galleryImageUrls?: string[];
    galleryImagePaths?: string[];
  }) => void;
}

export const ImageUploadSection: React.FC<ImageUploadSectionProps> = ({
  weddingId,
  coverImageUrl,
  coverImagePath,
  galleryImageUrls,
  galleryImagePaths,
  onChange,
}) => {
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [galleryProgress, setGalleryProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setCoverProgress(0);

    try {
      const previousPath = coverImagePath;
      const result = await uploadWeddingImage(weddingId, 'cover', file, setCoverProgress);
      onChange({
        coverImageUrl: result.url,
        coverImagePath: result.storagePath,
      });
      if (previousPath) {
        await deleteStorageFile(previousPath);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Cover image upload failed.');
    } finally {
      setCoverProgress(null);
    }
  };

  const handleRemoveCover = async () => {
    setErrorMsg(null);
    const oldPath = coverImagePath;
    onChange({ coverImageUrl: '', coverImagePath: '' });
    if (oldPath) {
      await deleteStorageFile(oldPath);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    if (galleryImageUrls.length + files.length > 12) {
      setErrorMsg('You can upload up to 12 gallery images per wedding.');
      return;
    }

    setErrorMsg(null);
    const nextUrls = [...galleryImageUrls];
    const nextPaths = [...galleryImagePaths];

    try {
      for (let i = 0; i < files.length; i += 1) {
        setGalleryProgress(0);
        const result = await uploadWeddingImage(weddingId, 'gallery', files[i], setGalleryProgress);
        nextUrls.push(result.url);
        nextPaths.push(result.storagePath);
      }
      onChange({
        galleryImageUrls: nextUrls,
        galleryImagePaths: nextPaths,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gallery image upload failed.');
    } finally {
      setGalleryProgress(null);
    }
  };

  const handleRemoveGalleryItem = async (index: number) => {
    setErrorMsg(null);
    const removedPath = galleryImagePaths[index];
    const nextUrls = galleryImageUrls.filter((_, idx) => idx !== index);
    const nextPaths = galleryImagePaths.filter((_, idx) => idx !== index);
    onChange({
      galleryImageUrls: nextUrls,
      galleryImagePaths: nextPaths,
    });
    if (removedPath) {
      await deleteStorageFile(removedPath);
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-xs text-[#991B1B]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Cover Image Upload */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h4 className="text-sm font-semibold text-[#1F2933]">Cover Image</h4>
            <p className="text-xs text-[#6E6558]">
              Optional portrait or landscape image displayed at the top of the invitation (JPG, PNG, WebP, max 5 MB).
            </p>
          </div>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleCoverUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={coverProgress !== null}
            onClick={() => coverInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CDB8] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#FAF8F4] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            {coverImageUrl ? 'Replace Cover' : 'Upload Cover'}
          </button>
        </div>

        {coverProgress !== null && (
          <div className="mb-3 p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD2]">
            <div className="flex items-center justify-between text-xs text-[#1B4332] mb-1.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Uploading cover image...
              </span>
              <span className="font-mono tabular-nums">{coverProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#E5DFD2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B4332] transition-all"
                style={{ width: `${coverProgress}%` }}
              />
            </div>
          </div>
        )}

        {coverImageUrl ? (
          <div className="relative rounded-xl overflow-hidden border border-[#D8CDB8] max-w-md bg-white">
            <img
              src={coverImageUrl}
              alt="Wedding cover preview"
              referrerPolicy="no-referrer"
              className="w-full h-52 object-cover"
            />
            <button
              type="button"
              onClick={() => void handleRemoveCover()}
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/95 text-[#991B1B] text-xs font-medium shadow-xs hover:bg-white cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            className="w-full max-w-md border border-dashed border-[#C5A869] rounded-xl p-6 text-center hover:bg-[#FAF8F4] transition-colors cursor-pointer"
          >
            <ImagePlus className="w-6 h-6 mx-auto mb-2 text-[#9A7B3E]" />
            <p className="text-xs font-medium text-[#1F2933]">Click to upload a cover photograph</p>
            <p className="text-[11px] text-[#73695C] mt-0.5">Stored in Firebase Storage</p>
          </button>
        )}
      </div>

      <div className="h-px bg-[#EFEAE0]" />

      {/* Gallery Images Upload */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-semibold text-[#1F2933]">
              Gallery Images ({galleryImageUrls.length}/12)
            </h4>
            <p className="text-xs text-[#6E6558]">
              Optional engagement or ceremony photographs shown below the invitation message.
            </p>
          </div>
          <input
            ref={galleryInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleGalleryUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={galleryProgress !== null || galleryImageUrls.length >= 12}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CDB8] bg-white text-xs font-medium text-[#1B4332] hover:bg-[#FAF8F4] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Add Gallery Photos
          </button>
        </div>

        {galleryProgress !== null && (
          <div className="mb-3 p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DFD2]">
            <div className="flex items-center justify-between text-xs text-[#1B4332] mb-1.5">
              <span className="flex items-center gap-1.5 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Uploading gallery image...
              </span>
              <span className="font-mono tabular-nums">{galleryProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#E5DFD2] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1B4332] transition-all"
                style={{ width: `${galleryProgress}%` }}
              />
            </div>
          </div>
        )}

        {galleryImageUrls.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {galleryImageUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="relative rounded-lg overflow-hidden border border-[#D8CDB8] aspect-square bg-white group"
              >
                <img
                  src={url}
                  alt={`Gallery item ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => void handleRemoveGalleryItem(idx)}
                  className="absolute top-1.5 right-1.5 p-1.5 rounded-md bg-white/95 text-[#991B1B] shadow-xs hover:bg-white cursor-pointer"
                  title="Delete gallery image"
                  aria-label={`Delete gallery image ${idx + 1}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

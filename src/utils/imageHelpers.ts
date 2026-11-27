import { MediaAsset } from '../types/portfolio';
import { createId } from '../data/presets';

export function sanitizeFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `asset-${Date.now()}.png`;
}

/**
 * Reads an uploaded image file and optimizes oversized photos (> 1600px)
 * so localStorage auto-save remains fast and ZIP bundles stay lightweight.
 */
export async function processImageUpload(file: File, maxDimension = 1600): Promise<MediaAsset> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a PNG, JPG, WebP, or SVG image file.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Image exceeds 12MB. Please upload a smaller file.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Preserve SVGs or small files directly
  if (file.type === 'image/svg+xml' || file.size < 350 * 1024) {
    return {
      id: createId('img'),
      filename: sanitizeFilename(file.name),
      mimeType: file.type,
      dataUrl: rawDataUrl,
      alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
    };
  }

  // Downscale large raster images smoothly
  return new Promise<MediaAsset>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      if (scale >= 1) {
        resolve({
          id: createId('img'),
          filename: sanitizeFilename(file.name),
          mimeType: file.type,
          dataUrl: rawDataUrl,
          alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
        });
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          id: createId('img'),
          filename: sanitizeFilename(file.name),
          mimeType: file.type,
          dataUrl: rawDataUrl,
          alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
        });
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const outDataUrl = canvas.toDataURL(outType, 0.86);
      resolve({
        id: createId('img'),
        filename: sanitizeFilename(file.name),
        mimeType: outType,
        dataUrl: outDataUrl,
        alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
      });
    };
    img.onerror = () => {
      resolve({
        id: createId('img'),
        filename: sanitizeFilename(file.name),
        mimeType: file.type,
        dataUrl: rawDataUrl,
        alt: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
      });
    };
    img.src = rawDataUrl;
  });
}

export async function processDocumentUpload(file: File): Promise<MediaAsset> {
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('File exceeds 8MB. Please upload a smaller PDF or document.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read uploaded document.'));
    reader.readAsDataURL(file);
  });
  return {
    id: createId('doc'),
    filename: sanitizeFilename(file.name),
    mimeType: file.type || 'application/octet-stream',
    dataUrl,
    alt: file.name,
  };
}

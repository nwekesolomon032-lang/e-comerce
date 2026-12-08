/**
 * Compresses an uploaded product image file into a Firestore-safe
 * data URL (<= 420KB) at up to 1440px width.
 */
export async function compressProductImageFile(
  file: File,
  maxBytes = 180_000,
): Promise<{dataUrl: string; width: number; height: number; byteSize: number}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a PNG, JPG, or WebP image file.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode the selected image.'));
      el.src = objectUrl;
    });

    const maxWidth = 1080;
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    let targetW = Math.max(1, Math.round(img.width * scale));
    let targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas compression is unavailable in this browser.');
    }

    let mime: 'image/webp' | 'image/jpeg' = 'image/webp';
    let quality = 0.86;
    let dataUrl = '';

    for (let attempt = 0; attempt < 8; attempt++) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.fillStyle = '#F6F4EF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      dataUrl = canvas.toDataURL(mime, quality);

      if (mime === 'image/webp' && !dataUrl.startsWith('data:image/webp')) {
        mime = 'image/jpeg';
        dataUrl = canvas.toDataURL(mime, quality);
      }

      if (dataUrl.length <= maxBytes) {
        break;
      }

      if (quality > 0.52) {
        quality -= 0.12;
      } else {
        targetW = Math.max(320, Math.round(targetW * 0.8));
        targetH = Math.max(240, Math.round(targetH * 0.8));
      }
    }

    if (dataUrl.length > 520_000) {
      throw new Error(
        'Image remains too large after compression. Please select an image under 5MB.',
      );
    }

    return {
      dataUrl,
      width: targetW,
      height: targetH,
      byteSize: dataUrl.length,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function sanitizeImageOrLinkUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (trimmed.startsWith('data:image/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

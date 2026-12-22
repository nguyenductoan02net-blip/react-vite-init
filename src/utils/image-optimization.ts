export interface OptimizeImageOptions {
  maxDimension?: number;
  quality?: number;
}

const DEFAULT_MAX_DIMENSION = 1920;
const DEFAULT_WEBP_QUALITY = 0.82;
const SKIPPED_MIME_TYPES = new Set<string>(['image/svg+xml', 'image/gif']);

export const toWebpFilename = (name: string): string => {
  const trimmed = name.trim() || 'image';
  if (/\.webp$/i.test(trimmed)) {
    return trimmed;
  }
  const lastDotIndex = trimmed.lastIndexOf('.');
  if (lastDotIndex > 0) {
    return `${trimmed.slice(0, lastDotIndex)}.webp`;
  }
  return `${trimmed}.webp`;
};

const loadImageElementFromFile = (
  file: File,
): Promise<{ element: HTMLImageElement; objectUrl: string } | null> => {
  if (
    typeof Image === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ element: img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
};

export const optimizeImageToWebp = async (
  file: File,
  options?: OptimizeImageOptions,
): Promise<File> => {
  if (typeof document === 'undefined' || SKIPPED_MIME_TYPES.has(file.type)) {
    return file;
  }

  const maxDimension = options?.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options?.quality ?? DEFAULT_WEBP_QUALITY;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.toBlob !== 'function') {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  let loadedElement: { element: HTMLImageElement; objectUrl: string } | null =
    null;

  try {
    let source: CanvasImageSource | null = null;
    let width = 0;
    let height = 0;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file).catch(() => null);
      if (bitmap) {
        source = bitmap;
        width = bitmap.width;
        height = bitmap.height;
      }
    }

    if (!source) {
      loadedElement = await loadImageElementFromFile(file);
      if (loadedElement) {
        source = loadedElement.element;
        width = loadedElement.element.naturalWidth;
        height = loadedElement.element.naturalHeight;
      }
    }

    if (!source || width <= 0 || height <= 0) {
      return file;
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    if (file.type === 'image/webp' && scale === 1) {
      return file;
    }

    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    ctx.drawImage(source, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (result: Blob | null) => resolve(result),
        'image/webp',
        quality,
      );
    });

    if (!blob || blob.type !== 'image/webp' || blob.size <= 0) {
      return file;
    }

    if (scale === 1 && blob.size >= file.size) {
      return file;
    }

    return new File([blob], toWebpFilename(file.name), {
      type: 'image/webp',
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  } finally {
    bitmap?.close?.();
    if (loadedElement?.objectUrl) {
      URL.revokeObjectURL(loadedElement.objectUrl);
    }
  }
};

export const optimizeImagesToWebp = async (
  files: File[],
  options?: OptimizeImageOptions,
): Promise<File[]> => {
  return Promise.all(
    files.map((file: File) => optimizeImageToWebp(file, options)),
  );
};

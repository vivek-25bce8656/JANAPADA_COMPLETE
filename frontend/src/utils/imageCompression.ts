export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_LONGEST_DIMENSION_PX = 1280;
export const TARGET_COMPRESSED_BYTES = 350 * 1024;
export const DEFAULT_COMPRESSION_QUALITY = 0.8;

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export interface ImageCompressionResult {
  file: File;
  originalBytes: number;
  finalBytes: number;
  width?: number;
  height?: number;
  wasResized: boolean;
  wasCompressed: boolean;
  preservedTransparency: boolean;
  usedFallback: boolean;
}

export interface CanvasLike {
  width: number;
  height: number;
  getContext: (type: "2d") => Canvas2DContextLike | null;
  toBlob?: (
    callback: (blob: Blob | null) => void,
    type?: string,
    quality?: number
  ) => void;
}

export interface Canvas2DContextLike {
  drawImage: (
    image: CanvasImageSource | DecodedImageLike,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ) => void;
  getImageData?: (
    sx: number,
    sy: number,
    sw: number,
    sh: number
  ) => { data: Uint8ClampedArray };
}

export type DecodedImageLike =
  | ImageBitmap
  | HTMLImageElement
  | {
      width: number;
      height: number;
      naturalWidth?: number;
      naturalHeight?: number;
      close?: () => void;
    };

export interface ImageCompressionDeps {
  loadImage?: (file: File) => Promise<DecodedImageLike>;
  createCanvas?: () => CanvasLike | null;
}

export function isSupportedImageType(mimeType: string): boolean {
  return ALLOWED_IMAGE_MIME_TYPES.has((mimeType || "").toLowerCase());
}

export function replaceFileExtensionForMime(
  originalName: string,
  mimeType: string
): string {
  const ext = MIME_TO_EXT[(mimeType || "").toLowerCase()] ?? ".jpg";
  const baseName = originalName.replace(/\.[^/.]+$/, "").trim() || "photo";
  return `${baseName}${ext}`;
}

export function computeTargetDimensions(
  width: number,
  height: number,
  maxDimension: number = MAX_LONGEST_DIMENSION_PX
): { width: number; height: number; resized: boolean } {
  if (width <= 0 || height <= 0) {
    return { width: 1, height: 1, resized: false };
  }
  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width, height, resized: false };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    resized: true,
  };
}

function defaultLoadImage(file: File): Promise<DecodedImageLike> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  if (
    typeof document === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return Promise.reject(new Error("Image decoder unavailable."));
  }
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    const timer = globalThis.setTimeout(() => {
      img.onload = null;
      img.onerror = null;
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image decode timed out."));
    }, 5000);
    img.onload = () => {
      globalThis.clearTimeout(timer);
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      globalThis.clearTimeout(timer);
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode image."));
    };
    img.src = objectUrl;
  });
}

function defaultCreateCanvas(): CanvasLike | null {
  if (typeof document === "undefined") {
    return null;
  }
  const canvas = document.createElement("canvas");
  if (!canvas || typeof canvas.getContext !== "function") {
    return null;
  }
  return canvas as unknown as CanvasLike;
}

function hasTransparentPixels(
  ctx: Canvas2DContextLike,
  width: number,
  height: number,
  sourceMime: string
): boolean {
  if (sourceMime === "image/jpeg") {
    return false;
  }
  if (typeof ctx.getImageData !== "function") {
    // Conservative: assume non-JPEG formats may contain alpha if pixel inspection is unavailable.
    return sourceMime === "image/png" || sourceMime === "image/webp";
  }
  try {
    const { data } = ctx.getImageData(0, 0, width, height);
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 255) {
        return true;
      }
    }
    return false;
  } catch {
    return sourceMime === "image/png" || sourceMime === "image/webp";
  }
}

function encodeCanvasToBlob(
  canvas: CanvasLike,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  if (typeof canvas.toBlob !== "function") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    canvas.toBlob?.((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Downscale and compress a JPEG, PNG, or WebP listing photo on the client.
 * - Preserves aspect ratio up to MAX_LONGEST_DIMENSION_PX (1280px), never enlarging.
 * - Preserves transparency (WebP / PNG fallback) when alpha pixels exist.
 * - Strips EXIF/GPS metadata via Canvas re-encoding unless falling back.
 * - Never returns an encoded blob larger than the original file.
 */
export async function compressListingImage(
  file: File,
  deps: ImageCompressionDeps = {}
): Promise<ImageCompressionResult> {
  const originalBytes = file.size;
  const sourceMime = (file.type || "").toLowerCase();

  const fallback = (): ImageCompressionResult => ({
    file,
    originalBytes,
    finalBytes: originalBytes,
    wasResized: false,
    wasCompressed: false,
    preservedTransparency: sourceMime !== "image/jpeg",
    usedFallback: true,
  });

  if (!isSupportedImageType(sourceMime) || originalBytes === 0) {
    return fallback();
  }

  const createCanvas = deps.createCanvas ?? defaultCreateCanvas;
  const loadImage = deps.loadImage ?? defaultLoadImage;

  const canvas = createCanvas();
  if (!canvas || typeof canvas.toBlob !== "function") {
    return fallback();
  }
  const initialCtx = canvas.getContext("2d");
  if (!initialCtx) {
    return fallback();
  }

  let decoded: DecodedImageLike;
  try {
    decoded = await loadImage(file);
  } catch {
    return fallback();
  }

  try {
    const srcWidth =
      "naturalWidth" in decoded && decoded.naturalWidth
        ? decoded.naturalWidth
        : decoded.width;
    const srcHeight =
      "naturalHeight" in decoded && decoded.naturalHeight
        ? decoded.naturalHeight
        : decoded.height;
    const { width, height, resized } = computeTargetDimensions(
      srcWidth,
      srcHeight,
      MAX_LONGEST_DIMENSION_PX
    );
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d") ?? initialCtx;

    ctx.drawImage(decoded, 0, 0, width, height);
    const containsAlpha = hasTransparentPixels(ctx, width, height, sourceMime);

    // Choose target MIME types in preference order while preserving transparency.
    const targetMimeOrder: string[] = containsAlpha
      ? ["image/webp", "image/png"]
      : sourceMime === "image/webp"
      ? ["image/webp", "image/jpeg"]
      : ["image/jpeg"];

    const qualitySteps = [DEFAULT_COMPRESSION_QUALITY, 0.72, 0.64];
    let bestBlob: Blob | null = null;

    for (const candidateMime of targetMimeOrder) {
      for (const quality of qualitySteps) {
        const encoded = await encodeCanvasToBlob(canvas, candidateMime, quality);
        if (!encoded || encoded.size === 0) {
          continue;
        }
        // Browsers that do not support WebP canvas encoding fall back to image/png;
        // respect the actual emitted MIME type and keep it if acceptable.
        if (!isSupportedImageType(encoded.type)) {
          continue;
        }
        if (bestBlob === null || encoded.size < bestBlob.size) {
          bestBlob = encoded;
        }
        if (encoded.size <= TARGET_COMPRESSED_BYTES) {
          break;
        }
        if (encoded.type === "image/png") {
          // PNG encoding ignores quality parameter; no need to loop qualities.
          break;
        }
      }
      if (bestBlob && bestBlob.size <= TARGET_COMPRESSED_BYTES) {
        break;
      }
    }

    if (!bestBlob || bestBlob.size >= originalBytes) {
      return {
        file,
        originalBytes,
        finalBytes: originalBytes,
        width: srcWidth,
        height: srcHeight,
        wasResized: false,
        wasCompressed: false,
        preservedTransparency: containsAlpha,
        usedFallback: !bestBlob,
      };
    }

    const outputMime = bestBlob.type.toLowerCase();
    const outputName = replaceFileExtensionForMime(file.name, outputMime);
    const compressedFile = new File([bestBlob], outputName, {
      type: outputMime,
      lastModified: file.lastModified,
    });

    return {
      file: compressedFile,
      originalBytes,
      finalBytes: compressedFile.size,
      width,
      height,
      wasResized: resized,
      wasCompressed: true,
      preservedTransparency: containsAlpha,
      usedFallback: false,
    };
  } catch {
    return fallback();
  } finally {
    if ("close" in decoded && typeof decoded.close === "function") {
      decoded.close();
    }
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function createSafePreviewUrl(file: File): string {
  if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    return URL.createObjectURL(file);
  }
  return "";
}

export function revokeSafePreviewUrl(url: string): void {
  if (url && typeof URL !== "undefined" && typeof URL.revokeObjectURL === "function") {
    URL.revokeObjectURL(url);
  }
}

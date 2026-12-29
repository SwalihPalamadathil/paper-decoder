export const MAX_IMAGE_PAGES = 5;
export const MAX_PDF_PAGES = 5;
// Vercel's default inbound body limit is 4.5 MB.
// Keep total base64 <= 3.8 MB so JSON request body stays safely under 4.5 MB.
export const MAX_TOTAL_BASE64_LENGTH = 3_800_000;
export const MAX_PDF_RAW_BYTES = Math.floor((MAX_TOTAL_BASE64_LENGTH * 3) / 4); // ~2.85 MB

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB hard cap per image before compression
const MIN_LONGEST_SIDE = 600;
const DEFAULT_MAX_DIMENSION = 1600;
const DEFAULT_JPEG_QUALITY = 0.85;

const COMPRESSION_TIERS = [
  { maxDimension: 1600, quality: 0.72 },
  { maxDimension: 1400, quality: 0.65 },
  { maxDimension: 1200, quality: 0.58 },
  { maxDimension: 1000, quality: 0.5 },
];

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const HEIC_EXTENSIONS = new Set(['heic', 'heif']);

// Quality warning thresholds (conservative to avoid false alarms on clean white paper)
const QUALITY_SAMPLE_MAX_SIDE = 480;
const DARK_MEAN_LUMA_THRESHOLD = 80;
const DARK_P90_LUMA_THRESHOLD = 140;
const BLUR_LAPLACIAN_VARIANCE_THRESHOLD = 55;

function getFileExtension(name) {
  if (typeof name !== 'string') return '';
  const lastDot = name.lastIndexOf('.');
  if (lastDot < 0) return '';
  return name.slice(lastDot + 1).toLowerCase();
}

export function isPdfFile(file) {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase().trim();
  const ext = getFileExtension(file.name);
  return mime === 'application/pdf' || (!mime && ext === 'pdf') || ext === 'pdf';
}

/**
 * Validates that a single selected image file is JPEG, PNG, or WebP and <= 10 MB.
 * Throws Error with code: 'HEIC_NOT_SUPPORTED', 'UNSUPPORTED_IMAGE', or 'FILE_TOO_LARGE'.
 */
export function validateImageFile(file) {
  if (!file) {
    throw new Error('UNSUPPORTED_IMAGE');
  }

  const mime = (file.type || '').toLowerCase().trim();
  const ext = getFileExtension(file.name);

  if (HEIC_MIME_TYPES.has(mime) || HEIC_EXTENSIONS.has(ext)) {
    throw new Error('HEIC_NOT_SUPPORTED');
  }

  const hasAllowedMime = ALLOWED_MIME_TYPES.has(mime);
  const hasAllowedExt = !mime && ALLOWED_EXTENSIONS.has(ext);

  if (!hasAllowedMime && !hasAllowedExt) {
    throw new Error('UNSUPPORTED_IMAGE');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }
}

export function countPdfPagesFromBytes(bytes) {
  let latin1 = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    latin1 += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }

  let maxCount = 0;
  const countRegex = /\/Type\s*\/Pages\b[\s\S]{0,400}?\/Count\s+(\d+)/g;
  let match;
  while ((match = countRegex.exec(latin1)) !== null) {
    const n = Number(match[1]);
    if (Number.isInteger(n) && n > maxCount) {
      maxCount = n;
    }
  }
  if (maxCount > 0) return maxCount;

  const pageMatches = latin1.match(/\/Type\s*\/Page(?![sA-Za-z])/g);
  return pageMatches ? pageMatches.length : null;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('UNSUPPORTED_IMAGE'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Validates a single PDF (magic header, <= ~2.85 MB so base64 stays under Vercel's 4.5 MB limit,
 * and <= 5 pages when page count is detectable) and encodes it as base64.
 */
export async function processPdfFile(file) {
  if (!file) {
    throw new Error('INVALID_PDF');
  }

  if (file.size > MAX_PDF_RAW_BYTES) {
    throw new Error('PDF_TOO_LARGE');
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Check %PDF- magic header
  if (
    bytes.length < 5 ||
    bytes[0] !== 0x25 || // %
    bytes[1] !== 0x50 || // P
    bytes[2] !== 0x44 || // D
    bytes[3] !== 0x46 || // F
    bytes[4] !== 0x2d // -
  ) {
    throw new Error('INVALID_PDF');
  }

  const pageCount = countPdfPagesFromBytes(bytes);
  if (pageCount !== null && pageCount > MAX_PDF_PAGES) {
    throw new Error('TOO_MANY_PAGES');
  }

  const base64 = await blobToBase64(file);
  if (base64.length > MAX_TOTAL_BASE64_LENGTH) {
    throw new Error('PDF_TOO_LARGE');
  }

  return {
    fileName: file.name || 'document.pdf',
    byteSize: file.size,
    pageCount,
    base64,
    mimeType: 'application/pdf',
  };
}

async function decodeImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: 'from-image',
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement below for older browsers
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('UNSUPPORTED_IMAGE'));
    };

    img.src = objectUrl;
  });
}

function fitWithinMaxDimension(width, height, maxDimension) {
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }
  const scale = maxDimension / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function normalizeRotation(rotationDegrees) {
  const step = Math.round(rotationDegrees / 90) * 90;
  return ((step % 360) + 360) % 360;
}

function analyzeCanvasQuality(sourceCanvas) {
  const sampleSize = fitWithinMaxDimension(
    sourceCanvas.width,
    sourceCanvas.height,
    QUALITY_SAMPLE_MAX_SIDE
  );

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = sampleSize.width;
  sampleCanvas.height = sampleSize.height;

  const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { isDark: false, isBlurry: false, meanLuma: 255, blurScore: 1000 };
  }

  ctx.drawImage(sourceCanvas, 0, 0, sampleSize.width, sampleSize.height);
  const { data, width, height } = ctx.getImageData(
    0,
    0,
    sampleSize.width,
    sampleSize.height
  );

  const pixelCount = width * height;
  if (pixelCount < 16 || width < 8 || height < 8) {
    return { isDark: false, isBlurry: false, meanLuma: 255, blurScore: 1000 };
  }

  const luma = new Float32Array(pixelCount);
  const histogram = new Uint32Array(256);
  let lumaSum = 0;

  for (let i = 0; i < pixelCount; i += 1) {
    const offset = i * 4;
    const y =
      0.299 * data[offset] +
      0.587 * data[offset + 1] +
      0.114 * data[offset + 2];
    luma[i] = y;
    lumaSum += y;
    const bin = Math.min(255, Math.max(0, Math.round(y)));
    histogram[bin] += 1;
  }

  const meanLuma = lumaSum / pixelCount;
  const p90Target = pixelCount * 0.9;
  let cumulative = 0;
  let p90Luma = 255;

  for (let bin = 0; bin < 256; bin += 1) {
    cumulative += histogram[bin];
    if (cumulative >= p90Target) {
      p90Luma = bin;
      break;
    }
  }

  // Laplacian variance on inner 80% region to focus on the paper, not outer edges
  const startX = Math.max(1, Math.floor(width * 0.1));
  const endX = Math.min(width - 2, Math.floor(width * 0.9));
  const startY = Math.max(1, Math.floor(height * 0.1));
  const endY = Math.min(height - 2, Math.floor(height * 0.9));

  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;

  for (let y = startY; y <= endY; y += 1) {
    const row = y * width;
    for (let x = startX; x <= endX; x += 1) {
      const idx = row + x;
      const lap =
        luma[idx - width] +
        luma[idx + width] +
        luma[idx - 1] +
        luma[idx + 1] -
        4 * luma[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount += 1;
    }
  }

  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const blurScore =
    lapCount > 0 ? lapSqSum / lapCount - lapMean * lapMean : 1000;

  const isDark =
    meanLuma < DARK_MEAN_LUMA_THRESHOLD && p90Luma < DARK_P90_LUMA_THRESHOLD;
  const isBlurry = blurScore < BLUR_LAPLACIAN_VARIANCE_THRESHOLD;

  return {
    isDark,
    isBlurry,
    meanLuma: Math.round(meanLuma),
    blurScore: Math.round(blurScore),
  };
}

function canvasToJpegBlob(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('UNSUPPORTED_IMAGE'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality
    );
  });
}

async function renderImageToJpeg(file, rotationDegrees, maxDimension, quality) {
  const decoded = await decodeImage(file);

  try {
    if (!decoded.width || !decoded.height) {
      throw new Error('UNSUPPORTED_IMAGE');
    }

    if (Math.max(decoded.width, decoded.height) < MIN_LONGEST_SIDE) {
      throw new Error('IMAGE_TOO_SMALL');
    }

    const rotation = normalizeRotation(rotationDegrees);
    const swapAxes = rotation === 90 || rotation === 270;

    const scaled = fitWithinMaxDimension(
      decoded.width,
      decoded.height,
      maxDimension
    );

    const outWidth = swapAxes ? scaled.height : scaled.width;
    const outHeight = swapAxes ? scaled.width : scaled.height;

    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('UNSUPPORTED_IMAGE');
    }

    // White paper fill so transparent PNGs do not turn black when exported as JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, outWidth, outHeight);

    ctx.save();
    ctx.translate(outWidth / 2, outHeight / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(
      decoded.source,
      -scaled.width / 2,
      -scaled.height / 2,
      scaled.width,
      scaled.height
    );
    ctx.restore();

    const imageQuality = analyzeCanvasQuality(canvas);
    const blob = await canvasToJpegBlob(canvas, quality);
    const base64 = await blobToBase64(blob);

    return {
      blob,
      base64,
      mimeType: 'image/jpeg',
      width: outWidth,
      height: outHeight,
      rotation,
      quality: imageQuality,
    };
  } finally {
    decoded.cleanup();
  }
}

/**
 * Validates, EXIF-orients, rotates, resizes (max 1600px longest side by default),
 * analyzes brightness/blur, and exports a JPEG (quality 0.85 by default).
 * Caller MUST call URL.revokeObjectURL(result.previewUrl) when done.
 */
export async function processImageFile(
  file,
  rotationDegrees = 0,
  options = {}
) {
  validateImageFile(file);

  const maxDimension = options.maxDimension || DEFAULT_MAX_DIMENSION;
  const quality = options.quality || DEFAULT_JPEG_QUALITY;

  const rendered = await renderImageToJpeg(
    file,
    rotationDegrees,
    maxDimension,
    quality
  );

  const previewUrl = URL.createObjectURL(rendered.blob);

  return {
    ...rendered,
    previewUrl,
  };
}

/**
 * Ensures the combined base64 payload for up to 5 photos stays under Vercel's 4.5 MB limit.
 * Re-compresses all photos progressively only when needed.
 * Returns array of { data, mimeType }.
 */
export async function prepareImagePagesForUpload(pageItems) {
  const currentTotal = pageItems.reduce(
    (sum, item) => sum + item.base64.length,
    0
  );

  if (currentTotal <= MAX_TOTAL_BASE64_LENGTH) {
    return pageItems.map((item) => ({
      data: item.base64,
      mimeType: item.mimeType,
    }));
  }

  for (const tier of COMPRESSION_TIERS) {
    const compressed = [];
    let total = 0;

    for (const item of pageItems) {
      const rendered = await renderImageToJpeg(
        item.file,
        item.rotation,
        tier.maxDimension,
        tier.quality
      );
      total += rendered.base64.length;
      compressed.push({
        data: rendered.base64,
        mimeType: rendered.mimeType,
      });
    }

    if (total <= MAX_TOTAL_BASE64_LENGTH) {
      return compressed;
    }
  }

  throw new Error('FILE_TOO_LARGE');
}

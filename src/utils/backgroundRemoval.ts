export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export type BackgroundRemovalMode = 'edge-flood' | 'global-color';

export interface BackgroundRemovalOptions {
  targetColor?: RgbColor;
  mode?: BackgroundRemovalMode;
  /** Color matching tolerance in 0..100 scale (default 20) */
  tolerance: number;
  /** Soft edge transition width in 0..30 scale (default 6) */
  feather?: number;
  /** Edge halo/spill removal strength in 0..100 scale (default 40) */
  defringe?: number;
  /** Optional seed coordinates when using edge-flood mode */
  seedPoints?: Array<{ x: number; y: number }>;
}

export interface BackgroundRemovalResult {
  output: Uint8ClampedArray;
  removedPixels: number;
  targetColor: RgbColor;
}

/** Mask override values for manual brush refinement */
export const BRUSH_AUTO = 0;
export const BRUSH_ERASE = 1;
export const BRUSH_RESTORE = 2;

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace(/^#/, '').trim();
  const normalized =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(normalized, 16);
  if (Number.isNaN(num)) {
    return { r: 255, g: 255, b: 255 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Sample corners and border midpoints of an image to infer the dominant solid background color.
 */
export function sampleEdgeBackgroundColor(data: Uint8ClampedArray, width: number, height: number): RgbColor {
  if (width <= 0 || height <= 0 || data.length < 4) {
    return { r: 255, g: 255, b: 255 };
  }

  const coords: Array<[number, number]> = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
    [0, Math.floor(height / 2)],
    [width - 1, Math.floor(height / 2)],
  ];

  const samples: RgbColor[] = [];
  for (const [x, y] of coords) {
    const idx = (y * width + x) * 4;
    if (data[idx + 3] > 20) {
      samples.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
    }
  }

  if (samples.length === 0) {
    return { r: 255, g: 255, b: 255 };
  }

  // Pick the sample that has the smallest total distance to all other edge samples (medoid)
  let bestIdx = 0;
  let bestScore = Infinity;
  for (let i = 0; i < samples.length; i++) {
    let total = 0;
    for (let j = 0; j < samples.length; j++) {
      total += colorDistance(samples[i].r, samples[i].g, samples[i].b, samples[j].r, samples[j].g, samples[j].b);
    }
    if (total < bestScore) {
      bestScore = total;
      bestIdx = i;
    }
  }

  return samples[bestIdx];
}

/**
 * Removes a solid or near-solid background from an RGBA buffer via edge flood-fill or global color matching,
 * with smooth feathering and color-spill de-fringing.
 */
export function removeSolidBackgroundBuffer(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: BackgroundRemovalOptions,
): BackgroundRemovalResult {
  const totalPixels = width * height;
  const output = new Uint8ClampedArray(data);
  if (totalPixels <= 0 || data.length < totalPixels * 4) {
    return {
      output,
      removedPixels: 0,
      targetColor: options.targetColor ?? { r: 255, g: 255, b: 255 },
    };
  }

  const targetColor = options.targetColor ?? sampleEdgeBackgroundColor(data, width, height);
  const mode: BackgroundRemovalMode = options.mode ?? 'edge-flood';
  const clampedTolerance = Math.max(0, Math.min(100, options.tolerance));
  const clampedFeather = Math.max(0, Math.min(30, options.feather ?? 6));
  const clampedDefringe = Math.max(0, Math.min(100, options.defringe ?? 40));

  // Max Euclidean RGB distance is ~441.67; map 0..100 tolerance into responsive 0..220 range
  const tolDist = (clampedTolerance / 100) * 220;
  const featherDist = (clampedFeather / 30) * 75;
  const maxDist = tolDist + featherDist;

  let removedPixels = 0;
  const touchedMask = new Uint8Array(totalPixels);

  const applyDistanceToPixel = (pxIndex: number, dist: number): boolean => {
    const off = pxIndex * 4;
    const origAlpha = data[off + 3];
    if (origAlpha === 0) return true;
    if (dist > maxDist) return false;

    touchedMask[pxIndex] = 1;
    if (dist <= tolDist || featherDist <= 0.001) {
      output[off + 3] = 0;
      removedPixels++;
      return true;
    }

    const ratio = (dist - tolDist) / featherDist; // 0..1
    const smoothRatio = ratio * ratio * (3 - 2 * ratio); // smoothstep
    const nextAlpha = Math.round(origAlpha * smoothRatio);
    output[off + 3] = Math.min(origAlpha, nextAlpha);
    if (nextAlpha < 128) {
      removedPixels++;
    }
    return true;
  };

  if (mode === 'global-color') {
    for (let i = 0; i < totalPixels; i++) {
      const off = i * 4;
      const dist = colorDistance(
        data[off],
        data[off + 1],
        data[off + 2],
        targetColor.r,
        targetColor.g,
        targetColor.b,
      );
      applyDistanceToPixel(i, dist);
    }
  } else {
    // Edge flood-fill using pre-allocated typed queue (O(N) linear scan, no allocations inside loop)
    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    const tryEnqueue = (x: number, y: number) => {
      if (x < 0 || x >= width || y < 0 || y >= height) return;
      const idx = y * width + x;
      if (visited[idx]) return;
      const off = idx * 4;
      const alpha = data[off + 3];
      const dist =
        alpha === 0
          ? 0
          : colorDistance(data[off], data[off + 1], data[off + 2], targetColor.r, targetColor.g, targetColor.b);
      if (dist <= maxDist) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    if (options.seedPoints && options.seedPoints.length > 0) {
      for (const pt of options.seedPoints) {
        tryEnqueue(Math.round(pt.x), Math.round(pt.y));
      }
    } else {
      for (let x = 0; x < width; x++) {
        tryEnqueue(x, 0);
        tryEnqueue(x, height - 1);
      }
      for (let y = 1; y < height - 1; y++) {
        tryEnqueue(0, y);
        tryEnqueue(width - 1, y);
      }
    }

    while (head < tail) {
      const idx = queue[head++];
      const off = idx * 4;
      const alpha = data[off + 3];
      const dist =
        alpha === 0
          ? 0
          : colorDistance(data[off], data[off + 1], data[off + 2], targetColor.r, targetColor.g, targetColor.b);

      applyDistanceToPixel(idx, dist);

      // Only propagate further through pixels well within background threshold or transparent gaps
      if (alpha === 0 || dist <= tolDist + featherDist * 0.5) {
        const x = idx % width;
        const y = (idx - x) / width;
        if (x > 0) tryEnqueue(x - 1, y);
        if (x + 1 < width) tryEnqueue(x + 1, y);
        if (y > 0) tryEnqueue(x, y - 1);
        if (y + 1 < height) tryEnqueue(x, y + 1);
      }
    }
  }

  // De-fringe pass: suppress background halo color spill along semi-transparent boundary pixels
  if (clampedDefringe > 0) {
    const strength = clampedDefringe / 100;
    const isBoundaryOpaque = new Uint8Array(totalPixels);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        const off = idx * 4;
        const a = output[off + 3];
        if (a === 0) continue;

        let touchesTransparent = a < 255 || touchedMask[idx] === 1;
        if (!touchesTransparent) {
          if (x > 0 && output[(idx - 1) * 4 + 3] < 64) touchesTransparent = true;
          else if (x + 1 < width && output[(idx + 1) * 4 + 3] < 64) touchesTransparent = true;
          else if (y > 0 && output[(idx - width) * 4 + 3] < 64) touchesTransparent = true;
          else if (y + 1 < height && output[(idx + width) * 4 + 3] < 64) touchesTransparent = true;
        }
        if (touchesTransparent) {
          isBoundaryOpaque[idx] = 1;
        }
      }
    }

    for (let i = 0; i < totalPixels; i++) {
      if (!isBoundaryOpaque[i]) continue;
      const off = i * 4;
      const alphaNorm = output[off + 3] / 255;
      const dist = colorDistance(
        output[off],
        output[off + 1],
        output[off + 2],
        targetColor.r,
        targetColor.g,
        targetColor.b,
      );

      // Estimate spill factor: stronger when pixel color is close to targetColor or semi-transparent
      const spillRadius = Math.max(45, tolDist + featherDist * 1.4);
      if (dist < spillRadius) {
        const closeness = 1 - dist / spillRadius;
        const factor = Math.min(0.85, strength * closeness * (alphaNorm < 1 ? 1 : 0.65));
        const denom = Math.max(0.2, 1 - factor);
        output[off] = Math.max(0, Math.min(255, Math.round((output[off] - factor * targetColor.r) / denom)));
        output[off + 1] = Math.max(0, Math.min(255, Math.round((output[off + 1] - factor * targetColor.g) / denom)));
        output[off + 2] = Math.max(0, Math.min(255, Math.round((output[off + 2] - factor * targetColor.b) / denom)));
        if (alphaNorm === 1 && closeness > 0.35) {
          output[off + 3] = Math.max(0, Math.round(output[off + 3] * (1 - factor * 0.45)));
        }
      }
    }
  }

  return {
    output,
    removedPixels,
    targetColor,
  };
}

/**
 * Applies a circular brush stroke segment onto a per-pixel brush override mask.
 */
export function applyBrushStrokeMask(
  mask: Uint8Array,
  width: number,
  height: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  action: 'erase' | 'restore',
): Uint8Array {
  const next = new Uint8Array(mask);
  const value = action === 'erase' ? BRUSH_ERASE : BRUSH_RESTORE;
  const r = Math.max(1, radius);
  const rSq = r * r;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(1, r * 0.35)));

  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(width - 1, Math.ceil(cx + r));
    const minY = Math.max(0, Math.floor(cy - r));
    const maxY = Math.min(height - 1, Math.ceil(cy + r));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const ox = x - cx;
        const oy = y - cy;
        if (ox * ox + oy * oy <= rSq) {
          next[y * width + x] = value;
        }
      }
    }
  }

  return next;
}

/**
 * Merges auto background-removal output with manual brush erase/restore overrides.
 */
export function compositeBrushMask(
  processed: Uint8ClampedArray,
  original: Uint8ClampedArray,
  brushMask: Uint8Array,
): Uint8ClampedArray {
  const result = new Uint8ClampedArray(processed);
  const total = brushMask.length;
  for (let i = 0; i < total; i++) {
    const m = brushMask[i];
    if (m === BRUSH_ERASE) {
      result[i * 4 + 3] = 0;
    } else if (m === BRUSH_RESTORE) {
      const off = i * 4;
      result[off] = original[off];
      result[off + 1] = original[off + 1];
      result[off + 2] = original[off + 2];
      result[off + 3] = original[off + 3];
    }
  }
  return result;
}

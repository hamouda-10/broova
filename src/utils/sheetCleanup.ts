export interface ExtractedRailDress {
  id: string;
  url: string;
  width: number;
  height: number;
  hookX: number;
}

interface ClipLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  side: 'left' | 'right'; // keep pixels strictly to the 'left' or 'right' of line
}

interface SheetDressSpec {
  id: string;
  sheet: 'a' | 'b';
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  clips?: ClipLine[];
}

const SHEET_URLS = {
  a: '/src/assets/images/modest_bridal_hanger_sheet_a_1795743269036.jpg',
  b: '/src/assets/images/modest_bridal_hanger_sheet_b_1795743296959.jpg',
};

// Exact 10 unique modest long-sleeve pure white bridal gowns across Sheet A (5) & Sheet B (5) (1376x768)
const DRESS_SPECS: SheetDressSpec[] = [
  // Sheet A: 5 modest white bridal gowns
  {
    id: 'bridal-royal-lace',
    sheet: 'a',
    x0: 8,
    x1: 270,
    y0: 42,
    y1: 726,
    clips: [{ x1: 266, y1: 425, x2: 204, y2: 650, side: 'left' }],
  },
  {
    id: 'bridal-cinderella-tulle',
    sheet: 'a',
    x0: 198,
    x1: 666,
    y0: 42,
    y1: 728,
    clips: [
      { x1: 316, y1: 350, x2: 198, y2: 650, side: 'right' },
      { x1: 544, y1: 350, x2: 666, y2: 650, side: 'left' },
    ],
  },
  {
    id: 'bridal-duchess-satin',
    sheet: 'a',
    x0: 564,
    x1: 856,
    y0: 42,
    y1: 726,
    clips: [
      { x1: 626, y1: 340, x2: 572, y2: 695, side: 'right' },
      { x1: 816, y1: 420, x2: 854, y2: 695, side: 'left' },
    ],
  },
  {
    id: 'bridal-katb-ketab-cape',
    sheet: 'a',
    x0: 822,
    x1: 1094,
    y0: 42,
    y1: 726,
    clips: [{ x1: 842, y1: 420, x2: 824, y2: 695, side: 'right' }],
  },
  {
    id: 'bridal-floral-bishop',
    sheet: 'a',
    x0: 1090,
    x1: 1368,
    y0: 42,
    y1: 726,
  },

  // Sheet B: 5 modest white bridal gowns (all 5 have clean full vertical blue gaps!)
  {
    id: 'bridal-mikado-bow',
    sheet: 'b',
    x0: 10,
    x1: 296,
    y0: 42,
    y1: 726,
  },
  {
    id: 'bridal-crystal-ballgown',
    sheet: 'b',
    x0: 296,
    x1: 584,
    y0: 42,
    y1: 726,
  },
  {
    id: 'bridal-chantilly-column',
    sheet: 'b',
    x0: 584,
    x1: 826,
    y0: 42,
    y1: 726,
  },
  {
    id: 'bridal-chiffon-cape',
    sheet: 'b',
    x0: 826,
    x1: 1094,
    y0: 42,
    y1: 726,
  },
  {
    id: 'bridal-guipure-lace',
    sheet: 'b',
    x0: 1094,
    x1: 1366,
    y0: 42,
    y1: 726,
  },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function isInsideClip(gx: number, gy: number, clips?: ClipLine[]): boolean {
  if (!clips || clips.length === 0) return true;
  for (let i = 0; i < clips.length; i++) {
    const c = clips[i];
    if (gy < Math.min(c.y1, c.y2) - 40) continue;
    const t = (gy - c.y1) / (c.y2 - c.y1);
    const lineX = c.x1 + t * (c.x2 - c.x1);
    if (c.side === 'left' && gx > lineX) return false;
    if (c.side === 'right' && gx < lineX) return false;
  }
  return true;
}

function sampleBackgroundColor(
  data: Uint8ClampedArray,
  W: number
): { r: number; g: number; b: number } {
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  // Sample top-left & top-right clean studio backdrop patches
  const patches = [
    { x0: 12, x1: 42, y0: 12, y1: 42 },
    { x0: W - 44, x1: W - 14, y0: 12, y1: 42 },
  ];
  for (const patch of patches) {
    for (let y = patch.y0; y < patch.y1; y++) {
      for (let x = patch.x0; x < patch.x1; x++) {
        const p = (y * W + x) * 4;
        sr += data[p];
        sg += data[p + 1];
        sb += data[p + 2];
        count++;
      }
    }
  }
  return {
    r: sr / count,
    g: sg / count,
    b: sb / count,
  };
}

function extractSingleDress(
  srcData: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  bg: { r: number; g: number; b: number },
  spec: SheetDressSpec
): Promise<ExtractedRailDress> {
  const sx0 = Math.max(0, spec.x0);
  const sx1 = Math.min(srcW - 1, spec.x1);
  const sy0 = Math.max(0, spec.y0);
  const sy1 = Math.min(srcH - 1, spec.y1);
  const rw = sx1 - sx0 + 1;
  const rh = sy1 - sy0 + 1;

  const out = new Uint8ClampedArray(rw * rh * 4);

  let minX = rw;
  let maxX = -1;
  let minY = rh;
  let maxY = -1;

  for (let ly = 0; ly < rh; ly++) {
    const gy = sy0 + ly;
    for (let lx = 0; lx < rw; lx++) {
      const gx = sx0 + lx;
      if (!isInsideClip(gx, gy, spec.clips)) continue;

      const sp = (gy * srcW + gx) * 4;
      const r = srcData[sp];
      const g = srcData[sp + 1];
      const b = srcData[sp + 2];

      const dr = r - bg.r;
      const dg = g - bg.g;
      const db = b - bg.b;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const blueExcess = b - (r * 0.7 + g * 0.3);

      // Rose-gold wire hanger pixels are warm copper (r > bg.r + 8 and r >= b - 4)
      const isWireHanger =
        gy < sy0 + 135 && r > bg.r + 7 && r >= b - 6 && dist >= 16;

      let alpha = 255;
      let nr = r;
      let ng = g;
      let nb = b;

      if (isWireHanger) {
        // Preserve crisp rose-gold wire hanger cleanly
        const ht = Math.min(1, Math.max(0, (dist - 14) / 22));
        alpha = Math.round(ht * 255);
        if (alpha > 0 && ht < 0.98) {
          const inv = 1 / Math.max(ht, 0.35);
          nr = clampByte((r - (1 - ht) * bg.r) * inv);
          ng = clampByte((g - (1 - ht) * bg.g) * inv);
          nb = clampByte((b - (1 - ht) * bg.b) * inv);
        }
      } else if (dist <= 32 && blueExcess >= 6 && lum < 152) {
        // Definite slate-blue studio background (including hanger triangle & lace openings)
        alpha = 0;
      } else if (dist < 96 && blueExcess > 2 && lum < 204) {
        // Smooth anti-aliased edge or semi-transparent tulle/lace over blue
        const rawT = Math.min(1, Math.max(0, (dist - 30) / 62));
        const smoothT = rawT * rawT * (3 - 2 * rawT);
        alpha = Math.round(smoothT * 255);

        if (alpha > 4) {
          // Despill / un-premultiply blue backdrop so tulle & lace edges stay pure bridal white!
          const denom = Math.max(smoothT, 0.28);
          nr = clampByte((r - (1 - smoothT) * bg.r) / denom);
          ng = clampByte((g - (1 - smoothT) * bg.g) / denom);
          nb = clampByte((b - (1 - smoothT) * bg.b) / denom);
          // Suppress any residual cool blue tint on semi-transparent edges
          const neutralAvg = (nr + ng) * 0.5;
          if (nb > neutralAvg + 3) {
            nb = clampByte(neutralAvg + 2);
          }
        }
      } else {
        // Solid pure white / ivory wedding dress fabric — NEVER punched with holes!
        alpha = 255;
        // Gentle despill only if slight blue bounce on bright edge
        const neutralAvg = (r + g) * 0.5;
        if (b > neutralAvg + 6 && lum > 165) {
          nb = clampByte(neutralAvg + 3);
        }
      }

      if (alpha > 6) {
        const dp = (ly * rw + lx) * 4;
        out[dp] = nr;
        out[dp + 1] = ng;
        out[dp + 2] = nb;
        out[dp + 3] = alpha;

        if (lx < minX) minX = lx;
        if (lx > maxX) maxX = lx;
        if (ly < minY) minY = ly;
        if (ly > maxY) maxY = ly;
      }
    }
  }

  // Fallback safeguard
  if (maxX <= minX || maxY <= minY) {
    return Promise.resolve({
      id: spec.id,
      url: SHEET_URLS[spec.sheet],
      width: rw,
      height: rh,
      hookX: Math.round(rw / 2),
    });
  }

  // Add tiny 2px transparent padding for crisp edges
  const pad = 2;
  const cx0 = Math.max(0, minX - pad);
  const cy0 = Math.max(0, minY - pad);
  const cw = Math.min(rw - cx0, maxX - minX + 1 + pad * 2);
  const ch = Math.min(rh - cy0, maxY - minY + 1 + pad * 2);

  // Auto-detect exact hook apex X from top 18px of trimmed sprite
  let hookXSum = 0;
  let hookCount = 0;
  for (let ty = minY; ty <= Math.min(maxY, minY + 18); ty++) {
    for (let tx = minX; tx <= maxX; tx++) {
      if (out[(ty * rw + tx) * 4 + 3] > 60) {
        hookXSum += tx - cx0;
        hookCount++;
      }
    }
  }
  const hookX = hookCount > 0 ? Math.round(hookXSum / hookCount) : Math.round(cw / 2);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return Promise.resolve({
      id: spec.id,
      url: SHEET_URLS[spec.sheet],
      width: cw,
      height: ch,
      hookX,
    });
  }

  const trimmed = ctx.createImageData(cw, ch);
  for (let y = 0; y < ch; y++) {
    const srcStart = ((cy0 + y) * rw + cx0) * 4;
    const dstStart = y * cw * 4;
    trimmed.data.set(out.subarray(srcStart, srcStart + cw * 4), dstStart);
  }
  ctx.putImageData(trimmed, 0, 0);

  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve({
          id: spec.id,
          url: blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'),
          width: cw,
          height: ch,
          hookX,
        });
      },
      'image/png'
    );
  });
}

export async function prepareModestRailDresses(): Promise<{
  dresses: Record<string, ExtractedRailDress>;
  revoke: () => void;
}> {
  const createdUrls: string[] = [];

  try {
    const [imgA, imgB] = await Promise.all([loadImage(SHEET_URLS.a), loadImage(SHEET_URLS.b)]);

    const getSheetData = (img: HTMLImageElement) => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      const bg = sampleBackgroundColor(data, c.width);
      return { data, w: c.width, h: c.height, bg };
    };

    const sheetA = getSheetData(imgA);
    const sheetB = getSheetData(imgB);

    const extracted = await Promise.all(
      DRESS_SPECS.map((spec) => {
        const src = spec.sheet === 'a' ? sheetA : sheetB;
        return extractSingleDress(src.data, src.w, src.h, src.bg, spec);
      })
    );

    const map: Record<string, ExtractedRailDress> = {};
    for (const item of extracted) {
      map[item.id] = item;
      if (item.url.startsWith('blob:')) {
        createdUrls.push(item.url);
      }
    }

    return {
      dresses: map,
      revoke: () => {
        createdUrls.forEach((u) => URL.revokeObjectURL(u));
      },
    };
  } catch {
    return {
      dresses: {},
      revoke: () => {},
    };
  }
}

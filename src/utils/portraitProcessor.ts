export type GridQuadrant = 'tl' | 'tr' | 'bl' | 'br';

export type WhitenMode = 'none' | 'lilac' | 'peach' | 'rose' | 'blush' | 'champagne' | 'ivory_edition';

export interface PortraitSpec {
  src: string;
  quadrant?: GridQuadrant;
  hasCrosshair?: boolean;
  whitenMode?: WhitenMode;
  flipX?: boolean;
}

const cache = new Map<string, Promise<string>>();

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

function cacheKey(spec: PortraitSpec): string {
  return `${spec.src}|${spec.quadrant || 'full'}|${spec.hasCrosshair ? 'x' : 'n'}|${spec.whitenMode || 'none'}|${spec.flipX ? 'f' : 'n'}`;
}

export function getProcessedPortraitUrl(spec: PortraitSpec): Promise<string> {
  // Native full-frame pure white portraits with no crop/recolor/flip need zero processing
  if (!spec.quadrant && (!spec.whitenMode || spec.whitenMode === 'none') && !spec.flipX) {
    return Promise.resolve(spec.src);
  }

  const key = cacheKey(spec);
  const existing = cache.get(key);
  if (existing) return existing;

  const task = (async () => {
    try {
      const img = await loadImage(spec.src);
      const W = img.naturalWidth;
      const H = img.naturalHeight;

      let sx = 0;
      let sy = 0;
      let sw = W;
      let sh = H;

      if (spec.quadrant) {
        const inset = spec.hasCrosshair ? 7 : 3;
        const halfW = Math.floor(W / 2);
        const halfH = Math.floor(H / 2);
        sw = halfW - inset;
        sh = halfH - inset;
        sx = spec.quadrant === 'tr' || spec.quadrant === 'br' ? halfW + inset : 0;
        sy = spec.quadrant === 'bl' || spec.quadrant === 'br' ? halfH + inset : 0;
      }

      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return spec.src;

      ctx.save();
      if (spec.flipX) {
        ctx.translate(sw, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      ctx.restore();

      const mode = spec.whitenMode;
      if (mode && mode !== 'none') {
        const imgData = ctx.getImageData(0, 0, sw, sh);
        const d = imgData.data;

        // Sample warm beige wall color from upper corners so backdrop stays 100% warm creamy plaster
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        let bgN = 0;
        for (let y = 12; y < 44; y++) {
          for (let x = 12; x < 44; x++) {
            const p = (y * sw + x) * 4;
            bgR += d[p];
            bgG += d[p + 1];
            bgB += d[p + 2];
            bgN++;
          }
        }
        bgR /= bgN;
        bgG /= bgN;
        bgB /= bgN;

        for (let y = 0; y < sh; y++) {
          const ny = y / sh;
          for (let x = 0; x < sw; x++) {
            const nx = x / sw;
            const p = (y * sw + x) * 4;
            const r = d[p];
            const g = d[p + 1];
            const b = d[p + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            if (mode === 'ivory_edition') {
              // Subtle luminous warm-ivory bridal grade while keeping studio wall cohesive
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (distWall > 20 && lum > 155) {
                d[p] = clampByte(r * 1.03 + 4);
                d[p + 1] = clampByte(g * 1.03 + 3);
                d[p + 2] = clampByte(b * 1.02 + 1);
              }
              continue;
            }

            // Soft silhouette mask centered on the bride (keeps left/right studio walls warm beige!)
            const cxDist = Math.abs(nx - 0.5);
            const inBrideX = cxDist < (ny < 0.28 ? 0.24 : ny < 0.55 ? 0.34 : 0.44);
            if (!inBrideX) continue;

            // Keep hands/face skin warm by avoiding small skin patches when needed
            const isFaceZone = ny > 0.08 && ny < 0.22 && cxDist < 0.09;

            let strength = 0;

            if (mode === 'lilac') {
              // Cool lilac/lavender fabric vs warm beige plaster wall
              const coolness = b - (r * 0.88 + g * 0.12);
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (!isFaceZone && (coolness > -8 || (distWall > 22 && b > g - 6))) {
                strength = Math.min(1, Math.max(0, (coolness + 16) / 22));
              }
            } else if (mode === 'peach') {
              // Warm coral-peach satin dress vs pale warm beige wall
              const chroma = r - b;
              const warmCoral = r - g;
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (!isFaceZone && chroma > 34 && warmCoral > 16 && distWall > 20) {
                strength = Math.min(1, (chroma - 30) / 36);
              }
            } else if (mode === 'rose') {
              // Dusty mauve-rose satin & lace dress vs light cream wall
              const roseExcess = r - g;
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (!isFaceZone && distWall > 24 && (roseExcess > 11 || lum < 192)) {
                strength = Math.min(1, (distWall - 18) / 36);
              }
            } else if (mode === 'blush') {
              // Soft blush pink tulle dress & hijab vs warm beige wall
              const pinkHue = r - g;
              const blueLift = b - g;
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (!isFaceZone && (pinkHue > 12 || (distWall > 18 && blueLift > -14))) {
                strength = Math.min(1, Math.max((pinkHue - 9) / 18, (distWall - 16) / 32));
              }
            } else if (mode === 'champagne') {
              // Warm champagne-gold & blush tulle ballgown -> luminous ivory pearl wedding gown
              const distWall = Math.hypot(r - bgR, g - bgG, b - bgB);
              if (!isFaceZone && distWall > 18 && ny > 0.07) {
                strength = Math.min(0.92, (distWall - 14) / 34);
              }
            }

            if (strength > 0.02) {
              // Lift fabric luminance smoothly into luminous pure bridal ivory-white (preserving fold shadows!)
              const targetLum =
                mode === 'rose'
                  ? Math.min(252, lum * 1.36 + 38)
                  : mode === 'peach'
                    ? Math.min(252, lum * 1.24 + 26)
                    : mode === 'lilac'
                      ? Math.min(253, lum * 1.15 + 22)
                      : Math.min(252, lum * 1.16 + 20);

              const tr = Math.min(254, targetLum + 3);
              const tg = Math.min(252, targetLum + 1);
              const tb = Math.min(248, targetLum - 3);

              d[p] = clampByte(r + (tr - r) * strength);
              d[p + 1] = clampByte(g + (tg - g) * strength);
              d[p + 2] = clampByte(b + (tb - b) * strength);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
      }

      return await new Promise<string>((resolve) => {
        canvas.toBlob(
          (blob) => {
            resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/jpeg', 0.92));
          },
          'image/jpeg',
          0.93
        );
      });
    } catch {
      return spec.src;
    }
  })();

  cache.set(key, task);
  return task;
}

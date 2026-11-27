import React, { useEffect, useState } from 'react';
import { DressItem } from '../data/dresses';
import { getProcessedPortraitUrl } from '../utils/portraitProcessor';

interface DressThumbnailProps {
  dress: DressItem;
  mode?: 'auto' | 'full' | 'detail';
  className?: string;
}

export const DressThumbnail: React.FC<DressThumbnailProps> = ({
  dress,
  mode = 'auto',
  className = '',
}) => {
  const needsCanvas =
    Boolean(dress.gridQuadrant) ||
    Boolean(dress.whitenMode && dress.whitenMode !== 'none') ||
    Boolean(dress.flipX);

  const [resolvedUrl, setResolvedUrl] = useState<string>(needsCanvas ? '' : dress.editorialImage);
  const [imgError, setImgError] = useState(false);
  const isDetail = mode === 'detail';

  useEffect(() => {
    setImgError(false);
    if (!needsCanvas) {
      setResolvedUrl(dress.editorialImage);
      return;
    }

    let alive = true;
    getProcessedPortraitUrl({
      src: dress.editorialImage,
      quadrant: dress.gridQuadrant,
      hasCrosshair: dress.gridHasCrosshair,
      whitenMode: dress.whitenMode,
      flipX: dress.flipX,
    }).then((url) => {
      if (alive) setResolvedUrl(url);
    });

    return () => {
      alive = false;
    };
  }, [
    dress.editorialImage,
    dress.gridQuadrant,
    dress.gridHasCrosshair,
    dress.whitenMode,
    dress.flipX,
    needsCanvas,
  ]);

  const blurBox = dress.flipX
    ? {
        ...dress.faceBlurBox,
        leftPct: 100 - dress.faceBlurBox.leftPct - dress.faceBlurBox.widthPct,
      }
    : dress.faceBlurBox;

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}
      style={{ backgroundColor: dress.photoBg || '#E8D9CB' }}
    >
      {!imgError && resolvedUrl ? (
        <div
          className={`relative h-full aspect-[896/1200] max-w-full overflow-hidden transition-transform duration-300 ${
            isDetail ? 'scale-[1.78] translate-y-[16%]' : 'scale-100 translate-y-0'
          }`}
        >
          <img
            src={resolvedUrl}
            alt={dress.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top select-none"
            draggable={false}
          />

          {/* Tight precision OVAL privacy concealment fitted strictly to face skin inside the hijab — ZERO square edges, ZERO visible facial features */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: `${blurBox.leftPct}%`,
              top: `${blurBox.topPct}%`,
              width: `${blurBox.widthPct}%`,
              height: `${blurBox.heightPct}%`,
              borderRadius: '50%',
              clipPath: 'ellipse(48% 50% at 50% 50%)',
              WebkitClipPath: 'ellipse(48% 50% at 50% 50%)',
              backdropFilter: 'blur(26px)',
              WebkitBackdropFilter: 'blur(26px)',
              background:
                'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(224, 196, 178, 0.99) 0%, rgba(224, 196, 178, 0.96) 54%, rgba(224, 196, 178, 0.72) 76%, rgba(224, 196, 178, 0) 100%)',
              maskImage:
                'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, rgba(0,0,0,0.82) 78%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, rgba(0,0,0,0.82) 78%, transparent 100%)',
            }}
          />
        </div>
      ) : !imgError ? (
        <div className="w-full h-full animate-pulse bg-[#EAE0D5]" />
      ) : (
        <div className="flex flex-col items-center justify-center p-6 text-center text-[#3A2620]">
          <span className="font-ruqaa text-2xl">{dress.name}</span>
          <span className="text-xs text-[#8A6F66] mt-1">{dress.colorName}</span>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  DRESSES,
  DressCategory,
  DressItem,
  FLOOR_Y,
  HOOK_Y,
  RAIL_DRESSES,
  RAIL_L,
  RAIL_W,
  RAW_ASSETS,
  formatEgp,
  higgsUrl,
} from '../data/dresses';
import { ExtractedRailDress } from '../utils/sheetCleanup';

export interface BoutiqueRailHandle {
  flyDressToBag: (railIndex: number, onComplete: () => void) => void;
  showToast: (message: string) => void;
}

interface BoutiqueRailHeroProps {
  railReady: boolean;
  extractedRailDresses: Record<string, ExtractedRailDress>;
  bagCount: number;
  baggedRailIndices: Set<number>;
  onSelectDress: (dress: DressItem) => void;
  onOpenBag: () => void;
  quickSearch: string;
  onQuickSearchChange: (val: string) => void;
  selectedCategory: 'all' | DressCategory;
  onQuickCategorySelect: (cat: 'all' | DressCategory) => void;
  onJumpToCatalog: () => void;
}

const PLATE_URL = higgsUrl(RAW_ASSETS.plate, 2048, 85);
const RAIL_URL = higgsUrl(RAW_ASSETS.rail, 2048, 85);
const BAG_URL = higgsUrl(RAW_ASSETS.bag, 2048, 85);

const REST_DRESS_HEIGHT = 456;
const IDLE_L1 = 'اختاري فستان زفافكِ المحتشم.';
const IDLE_L2_DESKTOP = 'مرّري المؤشر لتقليب فساتين الزفاف البيضاء المحتشمة · اضغطي للمعاينة على الموديل المحجبة.';
const IDLE_L2_TOUCH = 'المسي الفستان للمعاينة · المسيه مرة أخرى لعرضه على الموديل المحجبة والحجز.';

export const BoutiqueRailHero = React.forwardRef<BoutiqueRailHandle, BoutiqueRailHeroProps>(
  (
    {
      railReady,
      extractedRailDresses,
      bagCount,
      baggedRailIndices,
      onSelectDress,
      onOpenBag,
      quickSearch,
      onQuickSearchChange,
      selectedCategory,
      onQuickCategorySelect,
      onJumpToCatalog,
    },
    ref
  ) => {
    const heroRef = useRef<HTMLDivElement>(null);
    const mobileRackRef = useRef<HTMLDivElement>(null);
    const bagBtnRef = useRef<HTMLButtonElement>(null);
    const bagBadgeRef = useRef<HTMLSpanElement>(null);
    const dressRefs = useRef<(HTMLDivElement | null)[]>([]);
    const hlLine1Ref = useRef<HTMLSpanElement>(null);
    const hlLine2Ref = useRef<HTMLSpanElement>(null);
    const subRef = useRef<HTMLParagraphElement>(null);
    const captionRef = useRef<HTMLDivElement>(null);

    const [viewport, setViewport] = useState({
      w: typeof window !== 'undefined' ? window.innerWidth : 1440,
      h: typeof window !== 'undefined' ? window.innerHeight : 900,
    });
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const [hoveredIdx, setHoveredIdx] = useState<number>(-1);
    const [hitsDisabled, setHitsDisabled] = useState(false);
    const [flyingIdx, setFlyingIdx] = useState<number>(-1);
    const [goneTemporary, setGoneTemporary] = useState<Set<number>>(new Set());

    const [introPending, setIntroPending] = useState(true);
    const introPlayedRef = useRef(false);
    const dressesRevealedRef = useRef(false);

    const [captionText, setCaptionText] = useState({ l1: IDLE_L1, l2: IDLE_L2_DESKTOP });
    const [captionSwapping, setCaptionSwapping] = useState(false);
    const captionTimerRef = useRef<number | null>(null);
    const [toastMsg, setToastMsg] = useState('');
    const [toastVisible, setToastVisible] = useState(false);
    const toastTimerRef = useRef<number | null>(null);

    const isMobile = viewport.w < 820;

    useEffect(() => {
      const touchMql = window.matchMedia('(hover: none)');
      const updateTouch = () => {
        setIsTouchDevice(touchMql.matches);
        setCaptionText((prev) =>
          prev.l1 === IDLE_L1
            ? { l1: IDLE_L1, l2: touchMql.matches ? IDLE_L2_TOUCH : IDLE_L2_DESKTOP }
            : prev
        );
      };
      updateTouch();
      touchMql.addEventListener?.('change', updateTouch);

      const onResize = () => {
        setViewport({ w: window.innerWidth, h: window.innerHeight });
      };
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        touchMql.removeEventListener?.('change', updateTouch);
      };
    }, []);

    // Desktop stage transform math
    const desktopMetrics = useMemo(() => {
      const W = viewport.w;
      const H = Math.min(Math.max(viewport.h, 680), 980);
      const cover = Math.max(W / 1440, H / 900);
      const u = 900 * cover - H > 24 * cover ? H / 888 : cover;
      const ox = (W - 1440 * u) / 2;
      const oy = (H - 900 * u) * 0.4;
      const n = Math.min(Math.max(Math.min(W / 1440, H / 900), 0.72), 1.35);
      const nx = Math.max(ox, 0);
      const capTop = Math.min(oy + 835 * u, H - 64 * u);
      const capLeft = ox + 839 * u;
      return { W, H, u, ox, oy, n, nx, capTop, capLeft };
    }, [viewport.w, viewport.h]);

    useEffect(() => {
      document.documentElement.style.setProperty('--n', String(desktopMetrics.n));
      document.documentElement.style.setProperty('--nx', `${desktopMetrics.nx}px`);
    }, [desktopMetrics.n, desktopMetrics.nx]);

    // Mobile horizontal swipe rack sizing
    const mobileMetrics = useMemo(() => {
      const W = viewport.w;
      const baseH = Math.min(viewport.h * 0.6, 540);
      const u = Math.max(baseH / 684, W / 1148);
      const rackH = 684 * u;
      const trackW = 1440 * u;
      const initialScroll = 292 * u;
      return { u, rackH, trackW, initialScroll };
    }, [viewport.w, viewport.h]);

    useEffect(() => {
      if (isMobile && mobileRackRef.current) {
        mobileRackRef.current.scrollLeft = mobileMetrics.initialScroll;
      }
    }, [isMobile, mobileMetrics.initialScroll]);

    // Per-dress computed resting dimensions and hover enlargement factor
    const dressMetrics = useMemo(() => {
      return RAIL_DRESSES.map((d) => {
        const sprite = extractedRailDresses[d.id];
        const natW = sprite?.width ?? 260;
        const natH = sprite?.height ?? 660;
        const restScale = REST_DRESS_HEIGHT / natH;
        const restW = natW * restScale;
        const restH = REST_DRESS_HEIGHT;
        const hookX = (sprite?.hookX ?? natW / 2) * restScale;
        const k = Math.min(1.18, (FLOOR_Y - HOOK_Y - 12) / restH);
        return { restW, restH, hookX, k };
      });
    }, [extractedRailDresses]);

    // Neighbor-pushing slot layout for all 10 unique modest white wedding gowns on the rail
    const slots = useMemo(() => {
      const onRail = RAIL_DRESSES.map((_, idx) => idx).filter((idx) => !baggedRailIndices.has(idx));
      const n = onRail.length;
      const result: Record<number, { cx: number; left: number; width: number }> = {};

      if (n === 0) return result;

      const activeOnRail = hoveredIdx !== -1 && !baggedRailIndices.has(hoveredIdx);

      if (!activeOnRail || n === 1) {
        const step = RAIL_W / n;
        onRail.forEach((dressIdx, k) => {
          const left = RAIL_L + k * step;
          result[dressIdx] = { cx: left + step * 0.5, left, width: step };
        });
      } else {
        const m = dressMetrics[hoveredIdx];
        const G = Math.min(m.restW * m.k * 0.88 + 26, RAIL_W * 0.44);
        const otherW = (RAIL_W - G) / (n - 1);
        let cursor = RAIL_L;
        onRail.forEach((dressIdx) => {
          const w = dressIdx === hoveredIdx ? G : otherW;
          result[dressIdx] = { cx: cursor + w * 0.5, left: cursor, width: w };
          cursor += w;
        });
      }

      return result;
    }, [baggedRailIndices, hoveredIdx, dressMetrics]);

    const swapCaption = useCallback((l1: string, l2: string) => {
      if (captionTimerRef.current) window.clearTimeout(captionTimerRef.current);
      setCaptionSwapping(true);
      captionTimerRef.current = window.setTimeout(() => {
        setCaptionText({ l1, l2 });
        setCaptionSwapping(false);
      }, 110);
    }, []);

    const handleSetHover = useCallback(
      (idx: number) => {
        if (hitsDisabled) return;
        setHoveredIdx((prev) => {
          if (prev === idx) return prev;
          if (idx >= 0 && RAIL_DRESSES[idx] && !baggedRailIndices.has(idx)) {
            const d = RAIL_DRESSES[idx];
            swapCaption(
              `${d.name} · ${formatEgp(d.priceEgp)}`,
              `${d.categoryLabel} / ${d.silhouette} / المقاسات ${d.sizes[0]} – ${d.sizes[d.sizes.length - 1]}`
            );
          } else {
            swapCaption(IDLE_L1, isTouchDevice ? IDLE_L2_TOUCH : IDLE_L2_DESKTOP);
          }
          return idx;
        });
      },
      [baggedRailIndices, hitsDisabled, isTouchDevice, swapCaption]
    );

    const showToast = useCallback((message: string) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToastMsg(message);
      setToastVisible(true);
      toastTimerRef.current = window.setTimeout(() => {
        setToastVisible(false);
      }, 2800);
    }, []);

    // Load intro sequence
    useEffect(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const failsafe = window.setTimeout(() => setIntroPending(false), 2600);

      if (reduced) {
        setIntroPending(false);
        introPlayedRef.current = true;
        return () => window.clearTimeout(failsafe);
      }

      if (!introPlayedRef.current) {
        introPlayedRef.current = true;
        requestAnimationFrame(() => {
          setIntroPending(false);
          const ease = 'cubic-bezier(.2,.8,.2,1)';

          [hlLine1Ref.current, hlLine2Ref.current].forEach((el, idx) => {
            el?.animate(
              [
                { opacity: 0, transform: 'translateY(38%)', clipPath: 'inset(0 0 100% 0)' },
                { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0% 0)' },
              ],
              { duration: 950, delay: 140 + idx * 120, easing: ease, fill: 'backwards' }
            );
          });

          subRef.current?.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 900, delay: 380, easing: ease, fill: 'backwards' }
          );

          bagBtnRef.current?.animate(
            [
              { opacity: 0, transform: 'translateY(10px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 800, delay: 520, easing: ease, fill: 'backwards' }
          );

          captionRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 700,
            delay: 800,
            easing: ease,
            fill: 'backwards',
          });
        });
      }

      return () => window.clearTimeout(failsafe);
    }, []);

    // Stagger-reveal transparent cutout modest white wedding gowns once chroma-key finishes
    useEffect(() => {
      if (!railReady || dressesRevealedRef.current) return;
      dressesRevealedRef.current = true;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const ease = 'cubic-bezier(.2,.8,.2,1)';
      dressRefs.current.forEach((el, idx) => {
        el?.animate(
          [
            { opacity: 0, transform: 'translateY(-14px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 760, delay: idx * 45, easing: ease, fill: 'backwards' }
        );
      });
    }, [railReady]);

    // Fly-to-bag Web Animation
    useImperativeHandle(
      ref,
      () => ({
        showToast,
        flyDressToBag: (railIndex: number, onComplete: () => void) => {
          const dress = RAIL_DRESSES[railIndex];
          const el = dressRefs.current[railIndex];
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          if (!dress || !el || reduced) {
            onComplete();
            setHoveredIdx(-1);
            if (dress) showToast(`تمت إضافة «${dress.name}» إلى حقيبتكِ.`);
            return;
          }

          setHitsDisabled(true);
          setHoveredIdx(railIndex);

          if (isMobile && mobileRackRef.current) {
            mobileRackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
          }

          const slot = slots[railIndex];
          const cx = slot ? slot.cx : RAIL_L + RAIL_W / 2;
          const m = dressMetrics[railIndex];
          const dx = 186 - cx;
          const dy = 712 - HOOK_Y - m.restH * m.k * 0.16 * 0.55;

          const anim = el.animate(
            [
              { offset: 0, transform: 'translate(0px, 0px) scale(1)' },
              { offset: 0.2, transform: `translate(${0.06 * dx}px, -34px) scale(0.92)` },
              { offset: 0.48, transform: `translate(${0.45 * dx}px, ${0.2 * dy}px) scale(0.6)` },
              { offset: 0.76, transform: `translate(${0.85 * dx}px, ${0.72 * dy}px) scale(0.3)` },
              { offset: 0.9, transform: `translate(${dx}px, ${dy}px) scale(0.16)` },
              { offset: 1, transform: `translate(${dx}px, ${dy + 46}px) scale(0.144)` },
            ],
            {
              delay: 420,
              duration: 820,
              easing: 'cubic-bezier(.45,.05,.55,.95)',
              fill: 'forwards',
            }
          );

          const dropBehindTimer = window.setTimeout(() => {
            setFlyingIdx(railIndex);
          }, 420 + 820 * 0.55);

          anim.onfinish = () => {
            window.clearTimeout(dropBehindTimer);

            bagBtnRef.current?.animate(
              [
                { offset: 0, transform: 'translateY(0) scale(1, 1)' },
                { offset: 0.35, transform: 'translateY(4px) scale(1.05, 0.95)' },
                { offset: 0.7, transform: 'translateY(-2px) scale(0.98, 1.02)' },
                { offset: 1, transform: 'none' },
              ],
              { duration: 420, easing: 'ease-out' }
            );

            bagBadgeRef.current?.animate(
              [
                { transform: 'scale(1)' },
                { transform: 'scale(1.35)' },
                { transform: 'scale(1)' },
              ],
              { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }
            );

            setGoneTemporary((prev) => new Set(prev).add(railIndex));
            setFlyingIdx(-1);
            setHoveredIdx(-1);
            anim.cancel();
            setHitsDisabled(false);

            onComplete();
            showToast(`تمت إضافة «${dress.name}» إلى حقيبتكِ.`);

            requestAnimationFrame(() => {
              setGoneTemporary((prev) => {
                const next = new Set(prev);
                next.delete(railIndex);
                return next;
              });
            });
          };
        },
      }),
      [dressMetrics, isMobile, showToast, slots]
    );

    const hoveredDress =
      hoveredIdx >= 0 && !baggedRailIndices.has(hoveredIdx) ? RAIL_DRESSES[hoveredIdx] : null;
    const hoveredSlot = hoveredDress ? slots[hoveredIdx] : null;
    const stickerVisible = Boolean(hoveredDress && hoveredSlot && !hitsDisabled && flyingIdx === -1);
    const stickerLeft = hoveredSlot ? hoveredSlot.cx : 0;
    const stickerTop = hoveredDress
      ? HOOK_Y + dressMetrics[hoveredIdx].restH * dressMetrics[hoveredIdx].k - 22
      : 0;

    const renderStageContent = (forMobile: boolean) => (
      <>
        {!forMobile && (
          <>
            <img src={PLATE_URL} alt="" aria-hidden="true" className="stage-plate mirror-left" />
            <img src={PLATE_URL} alt="" aria-hidden="true" className="stage-plate mirror-right" />
          </>
        )}

        <img
          src={PLATE_URL}
          alt="غرفة أتيليه بِيرليه الوردية لفساتين الزفاف المحتشمة للمحجبات"
          className="stage-plate main-plate"
        />

        <img src={RAIL_URL} alt="" aria-hidden="true" className="stage-rail" />

        {!forMobile && (
          <>
            <h1 className="stage-hl">
              <span ref={hlLine1Ref} className="intro-hl-line">
                فرحة العمر.
              </span>
              <span ref={hlLine2Ref} className="intro-hl-line">
                بإطلالة محتشمة.
              </span>
            </h1>
            <p ref={subRef} className="stage-sub intro-sub">
              ٣٠ فستان زفاف أبيض محتشم للمحجبات بتصاميم مختلفة؛ جرّبي الحامل التفاعلي أو تصفحي التشكيلة الكاملة بحجز ودفع مصري فوري.
            </p>
          </>
        )}

        {/* 10 Cleanly Cut-Out Modest Long-Sleeve White Wedding Gowns Hanging on Wire Hangers */}
        {RAIL_DRESSES.map((dress, idx) => {
          const sprite = extractedRailDresses[dress.id];
          const isBagged = baggedRailIndices.has(idx) || goneTemporary.has(idx);
          const slot = slots[idx];
          const m = dressMetrics[idx];
          const isOn = hoveredIdx === idx && !isBagged;
          const isFlying = flyingIdx === idx;

          return (
            <div
              key={dress.id}
              ref={(el) => {
                dressRefs.current[idx] = el;
              }}
              className={`dress intro-dress ${isOn ? 'on' : ''} ${isFlying ? 'flying' : ''} ${
                isBagged ? 'gone' : ''
              }`}
              style={
                {
                  left: `${slot ? slot.cx : RAIL_L + (idx + 0.5) * (RAIL_W / RAIL_DRESSES.length)}px`,
                  zIndex: idx + 1,
                  opacity: railReady && sprite && !isBagged ? 1 : 0,
                  '--k': m.k,
                } as React.CSSProperties
              }
            >
              {sprite && (
                <img
                  src={sprite.url}
                  alt={dress.name}
                  draggable={false}
                  className="gown-sprite"
                  style={{
                    left: `${-m.hookX}px`,
                    top: `-4px`,
                    width: `${m.restW}px`,
                    height: `${m.restH}px`,
                    transformOrigin: `${m.hookX}px 4px`,
                  }}
                />
              )}
            </div>
          );
        })}

        {/* Hit columns */}
        <div
          className={`hits-layer ${hitsDisabled ? 'disabled' : ''}`}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') handleSetHover(-1);
          }}
        >
          {RAIL_DRESSES.map((dress, idx) => {
            if (baggedRailIndices.has(idx)) return null;
            const slot = slots[idx];
            if (!slot) return null;

            return (
              <button
                key={`hit-${dress.id}`}
                type="button"
                className="hit-col"
                aria-label={`${dress.name} - ${formatEgp(dress.priceEgp)}`}
                style={{
                  left: `${slot.left}px`,
                  width: `${slot.width}px`,
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') handleSetHover(idx);
                }}
                onFocus={() => handleSetHover(idx)}
                onClick={(e) => {
                  const nativeEvt = e.nativeEvent as PointerEvent;
                  const isNonMouse =
                    isTouchDevice || (nativeEvt.pointerType && nativeEvt.pointerType !== 'mouse');
                  if (isNonMouse && hoveredIdx !== idx) {
                    handleSetHover(idx);
                    return;
                  }
                  onSelectDress(dress);
                }}
              />
            );
          })}
        </div>

        {/* Sticker CTA */}
        <button
          type="button"
          className={`sticker ${stickerVisible ? 'show' : ''}`}
          style={{
            left: `${stickerLeft}px`,
            top: `${stickerTop}px`,
          }}
          onClick={() => {
            if (hoveredDress) onSelectDress(hoveredDress);
          }}
        >
          شاهدي على الموديل
        </button>

        {/* Glossy shopping bag standing in room */}
        <button
          ref={bagBtnRef}
          type="button"
          className="stage-bag intro-bag"
          aria-label={`حقيبة الإيجار (${bagCount} فساتين)`}
          onClick={onOpenBag}
        >
          <img src={BAG_URL} alt="حقيبة بِيرليه" className="stage-bag-img" />
          <span ref={bagBadgeRef} className="stage-bag-badge tabular-nums">
            {bagCount}
          </span>
        </button>

        {!forMobile && (
          <div
            style={{
              position: 'absolute',
              right: '38px',
              top: '861px',
              fontSize: '11px',
              color: 'rgba(58, 38, 32, 0.78)',
              fontFamily: 'Cairo, sans-serif',
              direction: 'rtl',
              zIndex: 10,
              pointerEvents: 'none',
            }}
          >
            أتيليه بِيرليه لفساتين الزفاف المحتشمة · القاهرة، مصر
          </div>
        )}
      </>
    );

    return (
      <section
        ref={heroRef}
        id="boutique-rail"
        className={`hero-shell ${introPending ? 'js-intro' : ''}`}
      >
        {!isMobile ? (
          <div className="hero-stage-viewport" style={{ height: `${desktopMetrics.H}px` }}>
            <div
              className="stage"
              style={{
                transform: `translate(${desktopMetrics.ox}px, ${desktopMetrics.oy}px) scale(${desktopMetrics.u})`,
              }}
            >
              {renderStageContent(false)}
            </div>

            <div
              ref={captionRef}
              className={`rail-caption intro-caption ${captionSwapping ? 'swap' : ''}`}
              style={{
                left: `${desktopMetrics.capLeft}px`,
                top: `${desktopMetrics.capTop}px`,
                transform: `translate(-50%, 0) scale(${desktopMetrics.u})`,
                transformOrigin: 'top center',
              }}
            >
              <div className="rail-caption-l1">{captionText.l1}</div>
              <div className="rail-caption-l2">{captionText.l2}</div>
              <div className={`rail-toast ${toastVisible ? 'show' : ''}`} role="status" aria-live="polite">
                {toastMsg}
              </div>
            </div>

            <button
              type="button"
              onClick={onJumpToCatalog}
              className="absolute bottom-4 right-8 z-40 flex items-center gap-2 px-4 py-2 rounded-full bg-[#FBF5F1]/90 backdrop-blur-sm border border-[#E3CFC6] text-[#3A2620] text-xs font-semibold hover:bg-[#1E1310] hover:text-[#FBF1EC] hover:border-[#1E1310] transition-colors cursor-pointer shadow-sm"
            >
              <span>تصفحي فساتين الزفاف للمحجبات ({DRESSES.length})</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            className="w-full"
            style={{
              background:
                'radial-gradient(130% 55% at 50% 0%, #F6E5D9, transparent 70%), #EED7C9',
            }}
          >
            <div className="pt-20 pb-2 px-5 text-right">
              <h1
                className="font-ruqaa font-bold text-[#2B1813] leading-[1.08]"
                style={{ fontSize: 'clamp(44px, 13vw, 66px)' }}
              >
                <span ref={hlLine1Ref} className="block intro-hl-line">
                  فرحة العمر.
                </span>
                <span ref={hlLine2Ref} className="block intro-hl-line">
                  بإطلالة محتشمة.
                </span>
              </h1>
              <p
                ref={subRef}
                className="intro-sub mt-3 text-[14.5px] leading-[1.6] text-[#3A2620] max-w-[330px]"
              >
                اسحبي يميناً ويساراً لتصفح فساتين الزفاف البيضاء المحتشمة بأكمام كاملة على الشماعات، واضغطي لمعاينتها على الموديل المحجبة.
              </p>
            </div>

            <div
              ref={mobileRackRef}
              className="mobile-rack-scroll w-full relative"
              style={{ height: `${mobileMetrics.rackH}px`, direction: 'ltr' }}
            >
              <div
                className="relative overflow-hidden"
                style={{
                  width: `${mobileMetrics.trackW}px`,
                  height: `${mobileMetrics.rackH}px`,
                }}
              >
                <div
                  className="stage"
                  style={{
                    transform: `translate(0px, ${-200 * mobileMetrics.u}px) scale(${mobileMetrics.u})`,
                  }}
                >
                  {renderStageContent(true)}
                </div>
              </div>
            </div>

            <div
              ref={captionRef}
              className={`relative px-5 pt-1 pb-6 min-h-[82px] text-center intro-caption ${
                captionSwapping ? 'swap' : ''
              }`}
            >
              <div className="rail-caption-l1 text-[20px]">{captionText.l1}</div>
              <div className="rail-caption-l2">{captionText.l2}</div>
              <div
                className={`rail-toast ${toastVisible ? 'show' : ''}`}
                style={{ top: '46px' }}
                role="status"
                aria-live="polite"
              >
                {toastMsg}
              </div>
            </div>
          </div>
        )}

        {/* Integrated First-Glance Advanced Search Strip */}
        <div className="w-full bg-[#FBF5F1] border-y border-[#E3CFC6]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onJumpToCatalog();
              }}
              className="relative flex-1 min-w-[240px]"
            >
              <Search className="w-4 h-4 text-[#8A6F66] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => onQuickSearchChange(e.target.value)}
                placeholder="ابحثي بين فساتين الزفاف للمحجبات حسب الدانتيل، السندريلا، الساتان، أو الكاب..."
                className="w-full h-11 pr-11 pl-28 rounded-xl bg-white border border-[#DCC3BA] text-sm text-[#3A2620] placeholder:text-[#8A6F66] focus:outline-none focus:border-[#3A2620] transition-colors"
              />
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-8 px-4 rounded-lg bg-[#1E1310] text-[#FBF1EC] text-xs font-semibold hover:bg-[#3A2620] transition-colors cursor-pointer whitespace-nowrap"
              >
                بحث متقدم
              </button>
            </form>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0 scrollbar-none">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onQuickCategorySelect(cat.id);
                      onJumpToCatalog();
                    }}
                    className={`h-9 px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#1E1310] text-[#FBF1EC]'
                        : 'bg-[#F2E1D8]/70 text-[#3A2620] hover:bg-[#F2BDB6]/55'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  }
);

BoutiqueRailHero.displayName = 'BoutiqueRailHero';

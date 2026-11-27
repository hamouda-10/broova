import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Check, MapPin, ShieldCheck, X } from 'lucide-react';
import {
  DURATION_MULTIPLIERS,
  DressItem,
  DressSize,
  RentalDuration,
  computeRentalPrice,
  formatEgp,
  getDefaultEventDate,
} from '../data/dresses';
import { DressThumbnail } from './DressThumbnail';

interface DressModalProps {
  dress: DressItem | null;
  onClose: () => void;
  onAddToBag: (payload: {
    dress: DressItem;
    size: DressSize;
    eventDate: string;
    duration: RentalDuration;
    deliveryMode: 'delivery' | 'zamalek' | 'tagamoa';
  }) => void;
}

export const DressModal: React.FC<DressModalProps> = ({ dress, onClose, onAddToBag }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [photoView, setPhotoView] = useState<'full' | 'detail'>('full');
  const [selectedSize, setSelectedSize] = useState<DressSize | null>('M');
  const [sizeError, setSizeError] = useState(false);
  const [eventDate, setEventDate] = useState<string>(getDefaultEventDate());
  const [duration, setDuration] = useState<RentalDuration>(3);
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'zamalek' | 'tagamoa'>('delivery');
  const [addedConfirm, setAddedConfirm] = useState(false);

  useEffect(() => {
    if (!dress) return;
    setPhotoView('full');
    setSelectedSize(dress.sizes.includes('M') ? 'M' : dress.sizes[0]);
    setSizeError(false);
    setDuration(3);
    setDeliveryMode('delivery');
    setEventDate(getDefaultEventDate());
    setAddedConfirm(false);

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
  }, [dress]);

  useEffect(() => {
    if (!dress) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dress, onClose]);

  if (!dress) return null;

  const computedRental = computeRentalPrice(dress.priceEgp, duration);

  const handleSubmit = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    if (addedConfirm) return;
    setAddedConfirm(true);

    window.setTimeout(() => {
      onAddToBag({
        dress,
        size: selectedSize,
        eventDate,
        duration,
        deliveryMode,
      });
    }, 380);
  };

  return (
    <div
      className="atelier-scrim p-0 md:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-dress-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="atelier-panel relative w-screen h-[100dvh] md:w-[min(86vw,1040px)] md:h-[min(86vh,680px)] md:rounded-[22px] overflow-hidden flex flex-col md:flex-row">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="إغلاق نافذة فستان الزفاف"
          className="absolute top-4 left-4 z-30 w-[34px] h-[34px] rounded-full bg-[#1E1310] text-[#FBF1EC] flex items-center justify-center hover:bg-[#3A2620] transition-colors cursor-pointer shadow-md"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Photo Column — Always Modest Hijabi Bridal Model */}
        <div
          className="relative w-full h-[44dvh] md:h-full md:w-[46%] shrink-0 overflow-hidden"
          style={{ backgroundColor: dress.photoBg || '#EFEAE4' }}
        >
          <DressThumbnail dress={dress} mode={photoView} />

          <div className="absolute bottom-[18px] left-1/2 -translate-x-1/2 z-20 flex items-center gap-[6px]">
            <button
              type="button"
              onClick={() => setPhotoView('full')}
              className={`h-[30px] px-[14px] rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
                photoView === 'full'
                  ? 'bg-[#1E1310] text-[#FBF1EC]'
                  : 'bg-[#FFF8F4] text-[#3A2620] hover:bg-white'
              }`}
            >
              على الموديل (محجبة)
            </button>
            <button
              type="button"
              onClick={() => setPhotoView('detail')}
              className={`h-[30px] px-[14px] rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs ${
                photoView === 'detail'
                  ? 'bg-[#1E1310] text-[#FBF1EC]'
                  : 'bg-[#FFF8F4] text-[#3A2620] hover:bg-white'
              }`}
            >
              تقريب التطريز
            </button>
          </div>
        </div>

        {/* Details Column */}
        <div className="flex-1 overflow-y-auto px-6 py-6 md:px-10 md:py-9 text-right">
          <div className="flex items-center justify-between gap-2">
            <span className="font-ruqaa text-[24px] text-[#B88068] leading-none">بِيرليه</span>
            <span className="text-xs text-[#8A6F66]">
              {dress.categoryLabel} · {dress.silhouette}
            </span>
          </div>

          <h2
            id="pdp-dress-title"
            className="mt-4 font-ruqaa text-[30px] md:text-[36px] font-bold text-[#1E1310] leading-tight"
          >
            {dress.name}
          </h2>

          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-[20px] font-bold text-[#1E1310] tabular-nums">
              {formatEgp(computedRental)}
            </span>
            <span className="text-xs text-[#8A6F66] tabular-nums">
              تأمين مسترد: {formatEgp(dress.depositEgp)}
            </span>
            <span className="text-xs text-[#8A6F66] line-through tabular-nums">
              قيمة الشراء {formatEgp(dress.retailValueEgp)}
            </span>
          </div>

          <p className="mt-3 text-[13.5px] leading-[1.7] text-[#3A2620] max-w-[440px]">
            {dress.description}
          </p>

          {/* Size Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between max-w-[440px]">
              <span className="text-xs font-bold text-[#1E1310]">اختاري مقاسكِ</span>
              <span className="text-[11px] text-[#8A6F66]">تعديل مقاس وبروفة مجانية</span>
            </div>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              {dress.sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setSelectedSize(sz);
                      setSizeError(false);
                    }}
                    className={`min-w-[44px] h-[36px] px-2.5 rounded-lg border text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E1310] border-[#1E1310] text-[#FBF1EC]'
                        : 'bg-[#FFF9F6] border-[#DCC3BA] text-[#3A2620] hover:border-[#3A2620]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            <p
              className={`mt-1.5 text-[11.5px] ${
                sizeError ? 'text-[#B4473C] font-semibold' : 'text-[#8A6F66]'
              }`}
            >
              {sizeError ? 'يرجى اختيار المقاس المناسب أولاً.' : 'اختاري المقاس ليصبح الفستان محجوزاً ليوم زفافكِ.'}
            </p>
          </div>

          {/* Rental Date & Duration */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[440px]">
            <div>
              <label
                htmlFor="pdp-event-date"
                className="flex items-center gap-1.5 text-xs font-bold text-[#1E1310] mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#B88068]" />
                <span>تاريخ الزفاف</span>
              </label>
              <input
                id="pdp-event-date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-[#FFF9F6] border border-[#DCC3BA] text-xs font-semibold text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
              />
            </div>

            <div>
              <span className="block text-xs font-bold text-[#1E1310] mb-1.5">مدة الإيجار</span>
              <div className="grid grid-cols-3 gap-1.5">
                {([3, 5, 7] as RentalDuration[]).map((d) => {
                  const active = duration === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(d)}
                      className={`h-9 rounded-lg border text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1E1310] border-[#1E1310] text-[#FBF1EC]'
                          : 'bg-[#FFF9F6] border-[#DCC3BA] text-[#3A2620] hover:border-[#3A2620]'
                      }`}
                    >
                      {DURATION_MULTIPLIERS[d].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Delivery / Atelier Fitting */}
          <div className="mt-4 max-w-[440px]">
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#1E1310] mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B88068]" />
              <span>طريقة الاستلام والبروفة</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'delivery', label: 'توصيل للمنزل' },
                { id: 'zamalek', label: 'فرع الزمالك' },
                { id: 'tagamoa', label: 'التجمع الخامس' },
              ].map((opt) => {
                const active = deliveryMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryMode(opt.id as 'delivery' | 'zamalek' | 'tagamoa')}
                    className={`h-9 px-2 rounded-lg border text-[11.5px] font-semibold transition-colors cursor-pointer truncate ${
                      active
                        ? 'bg-[#3A2620] border-[#3A2620] text-[#FBF1EC]'
                        : 'bg-[#FFF9F6] border-[#DCC3BA] text-[#3A2620] hover:border-[#3A2620]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="mt-5 w-full max-w-[440px] h-[48px] rounded-xl text-[#FBF1EC] text-[13px] font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            style={{
              backgroundColor: addedConfirm ? '#5E3A30' : '#1E1310',
            }}
          >
            {addedConfirm ? (
              <>
                <Check className="w-4 h-4" />
                <span>في حقيبتكِ ✓</span>
              </>
            ) : (
              <span>أضيفي إلى حقيبة الإيجار · {formatEgp(computedRental)}</span>
            )}
          </button>

          <details className="atelier-details mt-5 pt-3.5 border-t border-[#E3CFC6] max-w-[440px]">
            <summary className="flex items-center justify-between text-xs font-bold text-[#1E1310] select-none">
              <span>تفاصيل القماش، المقاس والتعقيم</span>
              <span className="disclosure-tri" aria-hidden="true" />
            </summary>
            <div className="mt-2.5 text-[12.5px] leading-[1.65] text-[#3A2620] space-y-1.5">
              <p>{dress.fabricAndFit}</p>
              <p className="text-[#8A6F66] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B88068] shrink-0" />
                <span>التنظيف الجاف والتعقيم بالبخار مشمولان بالكامل — لا داعي لغسل الفستان بعد الزفاف.</span>
              </p>
            </div>
          </details>

          <p className="mt-4 text-[11.5px] text-[#8A6F66]">
            ليلة العمر تستحق بريقاً ناعماً · الدفع متاح عبر إنستاباي، فودافون كاش، فوري، ميزة، أو عند الاستلام.
          </p>
        </div>
      </div>
    </div>
  );
};

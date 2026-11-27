import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Receipt,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  BagItem,
  DURATION_MULTIPLIERS,
  EGYPT_GOVERNORATES,
  formatEgp,
} from '../data/dresses';
import { DressThumbnail } from './DressThumbnail';

type PaymentMethodId = 'instapay' | 'vodafone_cash' | 'fawry' | 'card' | 'cod';

interface BagAndCheckoutDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onRemoveItem: (bagItemId: string) => void;
  onClearBagAfterOrder: () => void;
}

const DELIVERY_LABELS: Record<BagItem['deliveryMode'], string> = {
  delivery: 'توصيل لباب المنزل',
  zamalek: 'استلام وبروفة - فرع الزمالك',
  tagamoa: 'استلام وبروفة - التجمع الخامس',
};

const PAYMENT_METHODS: {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'instapay',
    title: 'إنستاباي (InstaPay)',
    subtitle: 'تحويل فوري بدون رسوم عبر تطبيق InstaPay مصر',
    icon: Smartphone,
  },
  {
    id: 'vodafone_cash',
    title: 'فودافون كاش / محافظ إلكترونية',
    subtitle: 'فودافون كاش · اتصالات كاش · أورنج كاش · WE Pay',
    icon: Wallet,
  },
  {
    id: 'fawry',
    title: 'فوري (Fawry Pay)',
    subtitle: 'كود دفع مرجعي عبر أي ماكينة فوري أو myFawry',
    icon: Receipt,
  },
  {
    id: 'card',
    title: 'بطاقة بنكية (ميزة / فيزا / ماستركارد)',
    subtitle: 'دفع إلكتروني مشفر بالبطاقات المصرية',
    icon: CreditCard,
  },
  {
    id: 'cod',
    title: 'الدفع عند الاستلام (كاش)',
    subtitle: 'ادفعي عند استلام الفستان ومعاينته مع المندوبة',
    icon: Banknote,
  },
];

export const BagAndCheckoutDrawer: React.FC<BagAndCheckoutDrawerProps> = ({
  open,
  items,
  onClose,
  onRemoveItem,
  onClearBagAfterOrder,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');

  // Checkout customer fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('القاهرة');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('instapay');
  const [paymentRef, setPaymentRef] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [formError, setFormError] = useState('');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Confirmed order snapshot
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    fawryCode?: string;
    items: BagItem[];
    rentalSubtotal: number;
    depositTotal: number;
    deliveryFee: number;
    customerName: string;
    phone: string;
    governorate: string;
    paymentTitle: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError('');
    if (step === 'confirmed' && items.length > 0) {
      setStep('bag');
    }
    requestAnimationFrame(() => closeBtnRef.current?.focus());
  }, [open, items.length, step]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const totals = useMemo(() => {
    const rentalSubtotal = items.reduce((acc, item) => acc + item.rentalPriceEgp, 0);
    const depositTotal = items.reduce((acc, item) => acc + item.depositEgp, 0);
    const needsShipping = items.some((i) => i.deliveryMode === 'delivery');
    const isGreaterCairo = governorate === 'القاهرة' || governorate === 'الجيزة';
    const deliveryFee = !needsShipping ? 0 : isGreaterCairo ? 0 : 120;
    return {
      rentalSubtotal,
      depositTotal,
      deliveryFee,
      grandTotal: rentalSubtotal + depositTotal + deliveryFee,
    };
  }, [items, governorate]);

  const handleCopy = (value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedText(value);
    window.setTimeout(() => setCopiedText(null), 1800);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('يرجى كتابة الاسم الكامل لإتمام الحجز.');
      return;
    }

    const cleanedPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125]\d{8}$/.test(cleanedPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح مكوّن من ١١ رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }

    if (!address.trim()) {
      setFormError('يرجى كتابة العنوان بالتفصيل أو المنطقة لتنسيق التوصيل.');
      return;
    }

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 16 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setFormError('يرجى استكمال بيانات البطاقة البنكية بشكل صحيح.');
        return;
      }
    }

    const randOrder = Math.floor(100000 + Math.random() * 899999);
    const orderNumber = `PRL-${randOrder}`;
    const fawryCode =
      paymentMethod === 'fawry'
        ? `789${Math.floor(1000000 + Math.random() * 8999999)}`
        : undefined;
    const methodObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod)!;

    setConfirmedOrder({
      orderNumber,
      fawryCode,
      items: [...items],
      rentalSubtotal: totals.rentalSubtotal,
      depositTotal: totals.depositTotal,
      deliveryFee: totals.deliveryFee,
      customerName: fullName.trim(),
      phone: cleanedPhone,
      governorate,
      paymentTitle: methodObj.title,
    });

    onClearBagAfterOrder();
    setStep('confirmed');
  };

  if (!open) return null;

  return (
    <div
      className="atelier-scrim p-0 md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="حقيبة الإيجار والدفع المصري"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="atelier-panel relative w-screen h-[100dvh] md:w-[min(500px,94vw)] md:h-[min(88vh,760px)] md:rounded-[22px] flex flex-col overflow-hidden text-right">
        {/* Top Bar inside Drawer */}
        <div className="px-6 pt-7 pb-4 border-b border-[#E3CFC6] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="العودة للحقيبة"
                className="w-8 h-8 rounded-full border border-[#DCC3BA] bg-white/80 text-[#3A2620] flex items-center justify-center hover:border-[#3A2620] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <div>
              <span className="font-ruqaa text-base text-[#B88068] block leading-none">بِيرليه · مصر</span>
              <h2 className="font-ruqaa text-[26px] font-bold text-[#1E1310] leading-tight mt-0.5">
                {step === 'bag' && 'اختياراتكِ المختارة.'}
                {step === 'checkout' && 'إتمام الحجز والدفع المصري'}
                {step === 'confirmed' && 'تم تأكيد حجزكِ بنجاح'}
              </h2>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق الحقيبة"
            className="w-[34px] h-[34px] rounded-full bg-[#1E1310] text-[#FBF1EC] flex items-center justify-center hover:bg-[#3A2620] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ================= STEP 1: BAG LIST ================= */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4">
                  <p className="font-ruqaa text-2xl text-[#2B1813]">لا توجد فساتين محجوزة بعد.</p>
                  <p className="mt-2 text-sm text-[#8A6F66] max-w-[280px] leading-relaxed">
                    اختاري فستانكِ المفضل من الحامل التفاعلي أو من تشكيلة الفساتين الكاملة بالأسفل.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 h-10 px-6 rounded-xl bg-[#1E1310] text-[#FBF1EC] text-xs font-semibold hover:bg-[#3A2620] transition-colors cursor-pointer"
                  >
                    استكشفي الفساتين
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E3CFC6]">
                  {items.map((item) => (
                    <li key={item.bagItemId} className="py-4 flex items-start gap-4">
                      {/* 62x82 exact 3:4 thumbnail */}
                      <div className="w-[62px] h-[82px] rounded-[10px] overflow-hidden bg-[#F3E6DE] shrink-0">
                        <DressThumbnail dress={item.dress} mode="auto" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[14.5px] font-bold text-[#1E1310] truncate">
                            {item.dress.name}
                          </h3>
                          <span className="text-[13.5px] font-bold text-[#1E1310] tabular-nums shrink-0">
                            {formatEgp(item.rentalPriceEgp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#8A6F66]">
                          {item.dress.colorName} · مقاس {item.size} · {DURATION_MULTIPLIERS[item.duration].label}
                        </p>
                        <p className="mt-0.5 text-[11.5px] text-[#8A6F66] tabular-nums">
                          تاريخ المناسبة: {item.eventDate} · {DELIVERY_LABELS[item.deliveryMode]}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[11.5px]">
                          <span className="text-[#8A6F66] tabular-nums">
                            تأمين مسترد: {formatEgp(item.depositEgp)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.bagItemId)}
                            className="text-[#8A6F66] underline underline-offset-2 hover:text-[#1E1310] transition-colors cursor-pointer"
                          >
                            إزالة
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[#E3CFC6] bg-[#FBF5F1]/90 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between text-xs text-[#8A6F66]">
                  <span>إجمالي الإيجار ({items.length})</span>
                  <span className="font-semibold text-[#3A2620] tabular-nums">
                    {formatEgp(totals.rentalSubtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#8A6F66]">
                  <span>مبلغ التأمين (يُرد كاملاً بعد الإرجاع)</span>
                  <span className="font-semibold text-[#3A2620] tabular-nums">
                    {formatEgp(totals.depositTotal)}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E3CFC6] flex items-center justify-between">
                  <span className="text-sm font-bold text-[#1E1310]">المجموع المستحق</span>
                  <span className="text-[19px] font-bold text-[#1E1310] tabular-nums">
                    {formatEgp(totals.rentalSubtotal + totals.depositTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-2 w-full h-[48px] rounded-xl bg-[#1E1310] text-[#FBF1EC] text-[13px] font-bold hover:bg-[#3A2620] transition-colors cursor-pointer"
                >
                  متابعة للحجز والدفع المصري
                </button>
              </div>
            )}
          </>
        )}

        {/* ================= STEP 2: EGYPTIAN CHECKOUT ================= */}
        {step === 'checkout' && (
          <form onSubmit={handleConfirmOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {/* Customer info */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#B88068]">١. بيانات العميلة والتوصيل في مصر</h3>
                <div>
                  <label className="block text-xs font-semibold text-[#3A2620] mb-1">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: مريم أحمد محمود"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#DCC3BA] text-sm text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3A2620] mb-1">
                      رقم الموبايل المصري (واتساب)
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#DCC3BA] text-sm text-right text-[#3A2620] tabular-nums focus:outline-none focus:border-[#3A2620]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3A2620] mb-1">
                      المحافظة
                    </label>
                    <select
                      value={governorate}
                      onChange={(e) => setGovernorate(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-[#DCC3BA] text-sm text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                    >
                      {EGYPT_GOVERNORATES.map((gov) => (
                        <option key={gov} value={gov}>
                          {gov}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3A2620] mb-1">
                    العنوان بالتفصيل (أو أقرب علامة مميزة)
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="مثال: شارع البرازيل، الزمالك — أو التجمع الخامس، الحي الثالث"
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#DCC3BA] text-sm text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                  />
                </div>
              </div>

              {/* Egyptian Payment Methods */}
              <div className="space-y-2.5 pt-2 border-t border-[#E3CFC6]">
                <h3 className="text-xs font-bold text-[#B88068]">٢. اختاري وسيلة الدفع المصرية</h3>

                <div className="space-y-2">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`w-full p-3 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#1E1310] shadow-xs'
                            : 'bg-white/60 border-[#DCC3BA] hover:border-[#3A2620]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#1E1310] text-[#FBF1EC]' : 'bg-[#F2E1D8] text-[#3A2620]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-[#1E1310]">{method.title}</div>
                          <div className="text-[11px] text-[#8A6F66] truncate">{method.subtitle}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? 'border-[#1E1310]' : 'border-[#DCC3BA]'
                          }`}
                        >
                          {active && <span className="w-2 h-2 rounded-full bg-[#1E1310]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Contextual Payment Method Details */}
                <div className="p-3.5 rounded-xl bg-white border border-[#E3CFC6] text-xs space-y-2.5">
                  {paymentMethod === 'instapay' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#8A6F66]">عنوان إنستاباي الرسمي لأتيليه بِيرليه:</span>
                        <button
                          type="button"
                          onClick={() => handleCopy('perle.atelier@instapay')}
                          className="inline-flex items-center gap-1 font-bold text-[#1E1310] hover:text-[#B88068] cursor-pointer"
                          dir="ltr"
                        >
                          <span>perle.atelier@instapay</span>
                          {copiedText === 'perle.atelier@instapay' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="رقم الحساب المحوّل منه أو رقم العملية المرجعي (اختياري الآن)"
                        className="w-full h-9 px-3 rounded-lg bg-[#FBF5F1] border border-[#DCC3BA] text-xs text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                      />
                    </>
                  )}

                  {paymentMethod === 'vodafone_cash' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#8A6F66]">رقم محفظة فودافون كاش:</span>
                        <button
                          type="button"
                          onClick={() => handleCopy('01098421500')}
                          className="inline-flex items-center gap-1 font-bold text-[#1E1310] hover:text-[#B88068] tabular-nums cursor-pointer"
                          dir="ltr"
                        >
                          <span>0109 842 1500</span>
                          {copiedText === '01098421500' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <input
                        type="tel"
                        dir="ltr"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="رقم المحفظة التي سيتم التحويل منها (مثال: 010xxxxxxxx)"
                        className="w-full h-9 px-3 rounded-lg bg-[#FBF5F1] border border-[#DCC3BA] text-xs text-right text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                      />
                    </>
                  )}

                  {paymentMethod === 'fawry' && (
                    <p className="text-[#3A2620] leading-relaxed">
                      بمجرد الضغط على <strong>تأكيد الحجز</strong> سيتم إصدار كود دفع <strong>فوري (Fawry)</strong> صالح لمدة ٢٤ ساعة للدفع من أي منفذ فوري في مصر أو عبر تطبيق myFawry.
                    </p>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="رقم البطاقة (ميزة / فيزا / ماستركارد) — 16 رقم"
                        className="w-full h-9 px-3 rounded-lg bg-[#FBF5F1] border border-[#DCC3BA] text-xs text-right tabular-nums text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          dir="ltr"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="h-9 px-3 rounded-lg bg-[#FBF5F1] border border-[#DCC3BA] text-xs text-center tabular-nums text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                        />
                        <input
                          type="password"
                          dir="ltr"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="CVV"
                          className="h-9 px-3 rounded-lg bg-[#FBF5F1] border border-[#DCC3BA] text-xs text-center tabular-nums text-[#3A2620] focus:outline-none focus:border-[#3A2620]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'cod' && (
                    <p className="text-[#3A2620] leading-relaxed">
                      تدفعين مبلغ الإيجار والتأمين كاش لمندوبة التوصيل عند استلام الفستان ومعاينته. التوصيل <strong>مجاني</strong> داخل القاهرة والجيزة.
                    </p>
                  )}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-[#B4473C] bg-[#B4473C]/8 px-3 py-2 rounded-lg">
                  {formError}
                </p>
              )}
            </div>

            {/* Checkout Footer Summary */}
            <div className="px-6 py-4 border-t border-[#E3CFC6] bg-[#FBF5F1] space-y-2 shrink-0">
              <div className="flex items-center justify-between text-xs text-[#8A6F66]">
                <span>الشحن ({governorate})</span>
                <span className="font-semibold text-[#3A2620] tabular-nums">
                  {totals.deliveryFee === 0 ? 'مجاني' : formatEgp(totals.deliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#1E1310]">الإجمالي (شامل التأمين المسترد)</span>
                <span className="text-lg font-bold text-[#1E1310] tabular-nums">
                  {formatEgp(totals.grandTotal)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full h-[48px] rounded-xl bg-[#1E1310] text-[#FBF1EC] text-[13px] font-bold hover:bg-[#3A2620] transition-colors cursor-pointer"
              >
                تأكيد الحجز الآن · {formatEgp(totals.grandTotal)}
              </button>
            </div>
          </form>
        )}

        {/* ================= STEP 3: CONFIRMED RECEIPT ================= */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="text-center space-y-2 py-2">
                <CheckCircle2 className="w-12 h-12 text-[#B88068] mx-auto" />
                <h3 className="font-ruqaa text-3xl text-[#1E1310]">
                  مبارك إطلالتكِ يا {confirmedOrder.customerName.split(' ')[0]}!
                </h3>
                <p className="text-xs text-[#8A6F66] leading-relaxed">
                  تم تسجيل حجزكِ في أتيليه بِيرليه وسيتواصل معكِ فريق التنسيق عبر واتساب على الرقم{' '}
                  <strong dir="ltr" className="text-[#3A2620] tabular-nums">
                    {confirmedOrder.phone}
                  </strong>{' '}
                  خلال ٣٠ دقيقة.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E3CFC6] space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E3CFC6]">
                  <span className="text-[#8A6F66]">رقم الحجز</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(confirmedOrder.orderNumber)}
                    className="inline-flex items-center gap-1.5 font-bold text-[#1E1310] tabular-nums cursor-pointer"
                    dir="ltr"
                  >
                    <span>#{confirmedOrder.orderNumber}</span>
                    {copiedText === confirmedOrder.orderNumber ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {confirmedOrder.fawryCode && (
                  <div className="p-3 rounded-xl bg-[#F2E1D8]/70 flex items-center justify-between">
                    <div>
                      <span className="block text-[11px] text-[#8A6F66]">كود الدفع عبر فوري (صالح ٢٤ ساعة)</span>
                      <strong className="text-base text-[#1E1310] tabular-nums" dir="ltr">
                        {confirmedOrder.fawryCode}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(confirmedOrder.fawryCode!)}
                      className="px-3 py-1.5 rounded-lg bg-[#1E1310] text-[#FBF1EC] text-[11px] font-semibold cursor-pointer"
                    >
                      {copiedText === confirmedOrder.fawryCode ? 'تم النسخ' : 'نسخ الكود'}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[#8A6F66]">وسيلة الدفع</span>
                  <span className="font-semibold text-[#3A2620]">{confirmedOrder.paymentTitle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8A6F66]">المحافظة</span>
                  <span className="font-semibold text-[#3A2620]">{confirmedOrder.governorate}</span>
                </div>

                <div className="pt-2 border-t border-[#E3CFC6] space-y-1.5">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.bagItemId} className="flex items-center justify-between">
                      <span className="text-[#3A2620]">
                        {item.dress.name} (مقاس {item.size} · {item.eventDate})
                      </span>
                      <span className="font-semibold text-[#1E1310] tabular-nums">
                        {formatEgp(item.rentalPriceEgp)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-[#E3CFC6] flex items-center justify-between text-sm font-bold text-[#1E1310]">
                  <span>الإجمالي (شامل تأمين مسترد {formatEgp(confirmedOrder.depositTotal)})</span>
                  <span className="tabular-nums">
                    {formatEgp(
                      confirmedOrder.rentalSubtotal +
                        confirmedOrder.depositTotal +
                        confirmedOrder.deliveryFee
                    )}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('bag');
                onClose();
              }}
              className="mt-6 w-full h-[48px] rounded-xl bg-[#1E1310] text-[#FBF1EC] text-xs font-bold hover:bg-[#3A2620] transition-colors cursor-pointer"
            >
              العودة لتصفح الفساتين
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

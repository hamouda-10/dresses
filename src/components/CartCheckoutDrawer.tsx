import React, { useEffect, useState } from 'react';
import {
  X,
  Trash2,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Banknote,
  Building2,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import {
  CROP,
  DressItem,
  EGYPT_GOVERNORATES,
  RENTAL_DURATIONS,
  calcRentalPrice,
  formatEGP,
} from '../data/dresses';
import { GarmentFace } from './GarmentFace';

export interface CartItem {
  uid: string;
  dress: DressItem;
  size: string;
  durationDays: 3 | 5 | 7;
  eventDate: string;
  quantity: number;
  isNew?: boolean;
}

type PaymentMethodId = 'vodafone_cash' | 'instapay' | 'card' | 'fawry' | 'cod';

interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
}

const EGYPT_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'vodafone_cash',
    label: 'فودافون كاش / محفظة إلكترونية',
    sublabel: 'فودافون، أورنج، اتصالات أو WE Pay',
    icon: <Smartphone className="w-4 h-4" />,
  },
  {
    id: 'instapay',
    label: 'إنستاباي (InstaPay)',
    sublabel: 'تحويل فوري لحساب دار فيريل الرسمي',
    icon: <Building2 className="w-4 h-4" />,
  },
  {
    id: 'card',
    label: 'بطاقة ميزة / فيزا / ماستركارد',
    sublabel: 'دفع آمن بالجنيه المصري عبر البنك',
    icon: <CreditCard className="w-4 h-4" />,
  },
  {
    id: 'fawry',
    label: 'فوري (Fawry Pay)',
    sublabel: 'استلمي كود دفع فوري وادفعي في أقرب فرع',
    icon: <Receipt className="w-4 h-4" />,
  },
  {
    id: 'cod',
    label: 'الدفع عند الاستلام (كاش)',
    sublabel: 'ادفعي للمندوب أو في فرع الأتيليه عند الاستلام',
    icon: <Banknote className="w-4 h-4" />,
  },
];

interface CartCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  sheetsFailed: boolean;
  onClose: () => void;
  onUpdateQty: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onClearCart: () => void;
}

interface OrderConfirmation {
  orderNumber: string;
  paymentMethod: PaymentMethodId;
  fawryCode?: string;
  customerName: string;
  governorate: string;
  totalDue: number;
  depositTotal: number;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  items,
  sheetsFailed,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState(EGYPT_GOVERNORATES[0].name);
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'atelier'>('delivery');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('vodafone_cash');
  const [walletRef, setWalletRef] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  // Reset to cart view when reopened if empty or after a finished order
  useEffect(() => {
    if (open && step === 'success') {
      setStep('cart');
      setConfirmation(null);
    }
  }, [open]);

  // Escape closes drawer
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const totalCount = items.reduce((acc, it) => acc + it.quantity, 0);
  const rentalSubtotal = items.reduce(
    (acc, it) => acc + calcRentalPrice(it.dress.price3Days, it.durationDays) * it.quantity,
    0
  );
  const depositSubtotal = items.reduce((acc, it) => acc + it.dress.deposit * it.quantity, 0);

  const govInfo = EGYPT_GOVERNORATES.find((g) => g.name === governorate) || EGYPT_GOVERNORATES[0];
  const shippingFee =
    deliveryMode === 'atelier' || rentalSubtotal >= 4000 ? 0 : govInfo.shipping;
  const grandTotal = rentalSubtotal + depositSubtotal + shippingFee;

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s|-/g, '');
    if (customerName.trim().length < 2) {
      setErrorMsg('من فضلكِ أدخلي اسمكِ الكامل.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(cleanedPhone)) {
      setErrorMsg('أدخلي رقم موبايل مصري صحيح (١١ رقماً يبدأ بـ 010 / 011 / 012 / 015).');
      return;
    }
    if (deliveryMode === 'delivery' && address.trim().length < 6) {
      setErrorMsg('من فضلكِ اكتبي عنوان التوصيل بالتفصيل.');
      return;
    }
    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (digits.length < 16 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setErrorMsg('من فضلكِ استكملي بيانات بطاقة ميزة أو فيزا بشكل صحيح.');
        return;
      }
    }

    setErrorMsg('');
    const orderNumber = `DV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const fawryCode =
      paymentMethod === 'fawry'
        ? `${Math.floor(7000000000 + Math.random() * 2999999999)}`
        : undefined;

    setConfirmation({
      orderNumber,
      paymentMethod,
      fawryCode,
      customerName: customerName.trim(),
      governorate,
      totalDue: grandTotal,
      depositTotal: depositSubtotal,
    });
    setStep('success');
    onClearCart();
  };

  return (
    <>
      {/* Subtle Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[#1A1716]/30 backdrop-blur-[2px] transition-opacity duration-500 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-in Drawer (anchored on left edge in RTL so it mirrors right-hand luxury drawers naturally) */}
      <aside
        aria-label="حقيبة الإيجار والدفع المصري"
        className={`fixed top-0 bottom-0 left-0 z-50 w-full sm:w-[500px] md:w-[540px] bg-[#FDFBF7] border-r border-[#DDD5C9] flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#ECE6DC]">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setStep('cart');
                }}
                aria-label="العودة إلى الحقيبة"
                className="w-9 h-9 rounded-full bg-[#EFEAE2] hover:bg-[#E4DDD1] text-[#1A1716] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-ruqaa text-2xl md:text-3xl font-bold text-[#1A1716]">
              {step === 'cart'
                ? 'حقيبة الإيجار'
                : step === 'checkout'
                  ? 'إتمام الدفع المصري'
                  : 'تم تأكيد حجزكِ'}
            </h2>
            {step === 'cart' && (
              <span className="min-w-[26px] h-[26px] px-2 rounded-full bg-[#E9E3DA] text-[#1A1716] text-xs font-bold flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الحقيبة"
            className="w-10 h-10 rounded-full bg-[#EFEAE2] hover:bg-[#E4DDD1] text-[#1A1716] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.7} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-ruqaa text-2xl font-bold text-[#1A1716]">
                    حقيبة الإيجار فارغة حالياً
                  </p>
                  <p className="mt-2 text-sm text-[#746A5E] max-w-xs">
                    تصفحي الشماعة الذهبية أو الكتالوج واختاري الفساتين المناسبة لمناسبتكِ القادمة.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-6 py-2.5 rounded-full bg-[#0E0D0C] text-white text-sm font-bold hover:bg-[#2A2623] transition-colors cursor-pointer"
                  >
                    استعراض الفساتين
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#ECE6DC]">
                  {items.map((item) => {
                    const unitRental = calcRentalPrice(item.dress.price3Days, item.durationDays);
                    const lineTotal = unitRental * item.quantity;
                    const cropH = CROP.front[item.dress.k][1] + 6;
                    const thumbScale = Math.min(0.115, 86 / cropH);
                    const durLabel =
                      RENTAL_DURATIONS.find((d) => d.days === item.durationDays)?.label || '٣ أيام';

                    return (
                      <div
                        key={item.uid}
                        className={`py-4 grid grid-cols-[76px_1fr_auto] gap-4 items-start ${
                          item.isNew ? 'animate-drawer-row' : ''
                        }`}
                      >
                        {/* Front Crop Studio Thumbnail */}
                        <div className="w-[76px] h-[96px] rounded-md bg-[#F3EEE6] flex items-start justify-center pt-1.5 overflow-hidden shrink-0">
                          <GarmentFace
                            k={item.dress.k}
                            view="front"
                            scale={thumbScale}
                            colorFilter={item.dress.colorFilter}
                            colorHex={item.dress.colorHex}
                            sheetsFailed={sheetsFailed}
                            centered
                            style={{ position: 'relative', left: 0 }}
                          />
                        </div>

                        {/* Item Details & Stepper */}
                        <div className="min-w-0">
                          <h3 className="font-ruqaa text-lg font-bold text-[#1A1716] leading-snug">
                            {item.dress.name}
                          </h3>
                          <div className="mt-1 text-xs text-[#6F665C] space-y-0.5 tabular-nums">
                            <div>
                              المقاس: <strong className="text-[#1A1716]">{item.size}</strong> · المدة:{' '}
                              <strong className="text-[#1A1716]">{durLabel}</strong>
                            </div>
                            <div>
                              تاريخ المناسبة: <span dir="ltr">{item.eventDate}</span>
                            </div>
                            <div className="text-[11px] text-[#8A7F72]">
                              تأمين مسترد: {formatEGP(item.dress.deposit * item.quantity)}
                            </div>
                          </div>

                          <div className="mt-3 flex items-center gap-3">
                            <div className="inline-flex items-center h-9 rounded border border-[#DCD4C8] bg-[#FAF7F2]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.uid, -1)}
                                aria-label="تقليل الكمية"
                                className="w-8 h-full flex items-center justify-center text-base text-[#1A1716] hover:bg-[#EFEBE4] transition-colors cursor-pointer"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.uid, 1)}
                                aria-label="زيادة الكمية"
                                className="w-8 h-full flex items-center justify-center text-base text-[#1A1716] hover:bg-[#EFEBE4] transition-colors cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.uid)}
                              aria-label={`إزالة ${item.dress.name}`}
                              className="p-2 text-[#8A7F72] hover:text-[#8E1928] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.7} />
                            </button>
                          </div>
                        </div>

                        {/* Line Total */}
                        <div className="text-left font-bold text-sm text-[#1A1716] tabular-nums whitespace-nowrap">
                          {formatEGP(lineTotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="egypt-checkout-form" onSubmit={handleConfirmOrder} className="space-y-5 py-2" noValidate>
              {/* Delivery Mode Toggle */}
              <div>
                <div className="text-xs font-bold text-[#5A5148] mb-2">طريقة الاستلام</div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('delivery')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      deliveryMode === 'delivery'
                        ? 'bg-[#0E0D0C] border-[#0E0D0C] text-white'
                        : 'bg-[#FAF7F2] border-[#DDD5C9] text-[#1A1716]'
                    }`}
                  >
                    توصيل لباب البيت (مصر)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('atelier')}
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                      deliveryMode === 'atelier'
                        ? 'bg-[#0E0D0C] border-[#0E0D0C] text-white'
                        : 'bg-[#FAF7F2] border-[#DDD5C9] text-[#1A1716]'
                    }`}
                  >
                    استلام وبروفة من الأتيليه
                  </button>
                </div>
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-bold text-[#5A5148] mb-1">
                    الاسم بالكامل
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="نورهان محمود"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                  />
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-bold text-[#5A5148] mb-1">
                    رقم الموبايل المصري
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010 9876 5432"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-right text-[#1A1716] focus:outline-none focus:border-[#1A1716] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="chk-gov" className="block text-xs font-bold text-[#5A5148] mb-1">
                    المحافظة
                  </label>
                  <select
                    id="chk-gov"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716] cursor-pointer"
                  >
                    {EGYPT_GOVERNORATES.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} {g.shipping === 0 ? '(توصيل مجاني)' : `(+${g.shipping} ج.م)`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-1.5 text-xs text-[#746A5E]">
                  {deliveryMode === 'atelier'
                    ? 'استلام مجاني مع قياس فوري في فرع الزمالك / التجمع / زايد / سموحة'
                    : govInfo.eta}
                </div>
              </div>

              {deliveryMode === 'delivery' && (
                <div>
                  <label htmlFor="chk-addr" className="block text-xs font-bold text-[#5A5148] mb-1">
                    العنوان بالتفصيل
                  </label>
                  <input
                    id="chk-addr"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الحي / الشارع / رقم العمارة / الدور"
                    className="w-full h-10 px-3 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                  />
                </div>
              )}

              {/* Egyptian Payment Methods */}
              <div>
                <div className="text-xs font-bold text-[#5A5148] mb-2">
                  اختاري وسيلة الدفع المصرية المناسبة
                </div>
                <div className="space-y-2">
                  {EGYPT_PAYMENT_METHODS.map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border text-right transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1A1716] bg-[#FAF7F2]'
                            : 'border-[#E5DEC9] bg-transparent hover:border-[#B5AA9B]'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            active ? 'bg-[#0E0D0C] text-white' : 'bg-[#EFEBE4] text-[#5A5148]'
                          }`}
                        >
                          {pm.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-[#1A1716]">{pm.label}</div>
                          <div className="text-[11px] text-[#746A5E]">{pm.sublabel}</div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? 'border-[#0E0D0C]' : 'border-[#C9C0B3]'
                          }`}
                        >
                          {active && <span className="w-2 h-2 rounded-full bg-[#0E0D0C]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Payment Details Box */}
              {paymentMethod === 'vodafone_cash' && (
                <div className="p-3.5 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] space-y-2.5 text-xs">
                  <div className="text-[#1A1716] leading-relaxed">
                    حوّلي المبلغ إلى رقم محفظة دار فيريل الرسمي:{' '}
                    <strong dir="ltr" className="tabular-nums text-sm">
                      0100 842 9100
                    </strong>
                  </div>
                  <input
                    type="text"
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value)}
                    placeholder="رقم المحفظة المحوَّل منها أو رقم العملية (اختياري الآن)"
                    className="w-full h-9 px-3 rounded border border-[#DDD5C9] bg-[#FDFBF7] text-xs text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                  />
                </div>
              )}

              {paymentMethod === 'instapay' && (
                <div className="p-3.5 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] space-y-2.5 text-xs">
                  <div className="text-[#1A1716] leading-relaxed">
                    عنوان الدفع على إنستاباي:{' '}
                    <strong dir="ltr" className="text-sm">
                      darverrel@instapay
                    </strong>
                  </div>
                  <input
                    type="text"
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value)}
                    placeholder="اسم حسابكِ على إنستاباي أو رقم المرجع (اختياري الآن)"
                    className="w-full h-9 px-3 rounded border border-[#DDD5C9] bg-[#FDFBF7] text-xs text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                  />
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="p-3.5 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] space-y-2.5">
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
                      const grouped = raw.replace(/(.{4})/g, '$1 ').trim();
                      setCardNumber(grouped);
                    }}
                    placeholder="5078 0300 1234 5678 (ميزة / فيزا)"
                    className="w-full h-9 px-3 rounded border border-[#DDD5C9] bg-[#FDFBF7] text-xs text-right text-[#1A1716] tabular-nums focus:outline-none focus:border-[#1A1716]"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      dir="ltr"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="h-9 px-3 rounded border border-[#DDD5C9] bg-[#FDFBF7] text-xs text-center text-[#1A1716] tabular-nums focus:outline-none focus:border-[#1A1716]"
                    />
                    <input
                      type="password"
                      dir="ltr"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="CVV"
                      className="h-9 px-3 rounded border border-[#DDD5C9] bg-[#FDFBF7] text-xs text-center text-[#1A1716] tabular-nums focus:outline-none focus:border-[#1A1716]"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'fawry' && (
                <div className="p-3.5 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] text-xs text-[#5A5148] leading-relaxed">
                  سيتم إصدار كود دفع فوري مكوّن من ١٠ أرقام فور الضغط على تأكيد الحجز، صالح للسداد خلال ٢٤ ساعة من أي منفذ فوري في مصر.
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="p-3.5 rounded-lg bg-[#EFEBE4]/80 border border-[#DDD5C9] text-xs text-[#5A5148] leading-relaxed">
                  ادفعي قيمة الإيجار والتأمين نقداً عند معاينة الفستان واستلامه. يُرد التأمين بالكامل نقداً أو عبر إنستاباي فور إرجاع الفستان.
                </div>
              )}

              {errorMsg && (
                <p role="alert" className="text-xs font-bold text-[#8E1928]">
                  {errorMsg}
                </p>
              )}
            </form>
          )}

          {step === 'success' && confirmation && (
            <div className="py-8 text-center space-y-5">
              <CheckCircle2 className="w-14 h-14 text-[#2E5E4E] mx-auto" strokeWidth={1.5} />
              <div>
                <h3 className="font-ruqaa text-3xl font-bold text-[#1A1716]">
                  مباركٌ لكِ إطلالتكِ يا {confirmation.customerName}
                </h3>
                <p className="mt-2 text-sm text-[#5A5148]">
                  تم تسجيل حجز الفساتين بنجاح وسيتواصل معكِ فريق دار فيريل لتأكيد موعد القياس والتسليم.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#DDD5C9] text-right space-y-2.5 text-sm tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-[#746A5E]">رقم الحجز</span>
                  <strong dir="ltr" className="text-[#1A1716]">{confirmation.orderNumber}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#746A5E]">المحافظة</span>
                  <strong className="text-[#1A1716]">{confirmation.governorate}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#746A5E]">وسيلة الدفع</span>
                  <strong className="text-[#1A1716]">
                    {EGYPT_PAYMENT_METHODS.find((m) => m.id === confirmation.paymentMethod)?.label}
                  </strong>
                </div>
                {confirmation.fawryCode && (
                  <div className="pt-2 border-t border-[#ECE6DC] flex items-center justify-between">
                    <span className="text-[#7F6743] font-bold">كود دفع فوري</span>
                    <strong dir="ltr" className="text-base text-[#1A1716]">
                      {confirmation.fawryCode}
                    </strong>
                  </div>
                )}
                <div className="pt-2 border-t border-[#ECE6DC] flex items-center justify-between">
                  <span className="text-[#746A5E]">الإجمالي (شاملاً التأمين المسترد)</span>
                  <strong className="text-base text-[#1A1716]">
                    {formatEGP(confirmation.totalDue)}
                  </strong>
                </div>
                <div className="text-xs text-[#2E5E4E] flex items-center gap-1.5 pt-1">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    تأمين بقيمة {formatEGP(confirmation.depositTotal)} يُرد بالكامل فور إرجاع الفستان.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  setConfirmation(null);
                  onClose();
                }}
                className="w-full h-12 rounded-full bg-[#0E0D0C] text-white text-sm font-bold hover:bg-[#2A2623] transition-colors cursor-pointer"
              >
                العودة إلى دار فيريل
              </button>
            </div>
          )}
        </div>

        {/* Drawer Footer Totals & Action */}
        {step !== 'success' && items.length > 0 && (
          <div className="border-t border-[#ECE6DC] bg-[#FDFBF7] px-6 py-5 space-y-3">
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex items-center justify-between text-[#5A5148]">
                <span>قيمة الإيجار ({totalCount} قطعة)</span>
                <span>{formatEGP(rentalSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#5A5148]">
                <span>التأمين المسترد عند الإرجاع</span>
                <span>{formatEGP(depositSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#5A5148]">
                <span>الشحن ({deliveryMode === 'atelier' ? 'استلام من الأتيليه' : governorate})</span>
                <span>{shippingFee === 0 ? 'مجاني' : formatEGP(shippingFee)}</span>
              </div>
              <div className="pt-2 border-t border-[#ECE6DC] flex items-center justify-between text-base font-bold text-[#1A1716]">
                <span>الإجمالي المستحق</span>
                <span>{formatEGP(grandTotal)}</span>
              </div>
            </div>

            <p className="text-[11.5px] text-[#8A7F72]">
              التنظيف والتعقيم بالبخار وتعديل المقاس مشمولة مجاناً. يُرد التأمين بالكامل عند الإرجاع.
            </p>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-[52px] rounded bg-[#0E0D0C] text-white text-[15px] font-bold hover:bg-[#2A2623] transition-colors cursor-pointer"
              >
                إتمام الحجز والدفع المصري
              </button>
            ) : (
              <button
                type="submit"
                form="egypt-checkout-form"
                className="w-full h-[52px] rounded bg-[#0E0D0C] text-white text-[15px] font-bold hover:bg-[#2A2623] transition-colors cursor-pointer"
              >
                تأكيد الحجز الآن · {formatEGP(grandTotal)}
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
};

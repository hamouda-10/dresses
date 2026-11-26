import React, { useEffect, useState } from 'react';
import { MapPin, Clock, Phone, CheckCircle2 } from 'lucide-react';
import { ATELIERS } from '../data/dresses';

interface EgyptianExperienceSectionProps {
  prefillDressName?: string;
}

const STEPS = [
  {
    num: '٠١',
    title: 'اختاري فستانكِ وتاريخ المناسبة',
    desc: 'تصفحي الشماعة الذهبية أو الكتالوج الكامل، وحددي المقاس ومدة الإيجار المناسبة (٣، ٥ أو ٧ أيام).',
  },
  {
    num: '٠٢',
    title: 'بروفة وتعديل مجاني قبل الاستلام',
    desc: 'فريق الخياطة بالأتيليه يضبط طول ومقاس الفستان بدقة ليلائمكِ تماماً دون أي تكلفة إضافية.',
  },
  {
    num: '٠٣',
    title: 'استلام من الأتيليه أو توصيل لباب البيت',
    desc: 'توصيل مؤمّن لجميع محافظات مصر في حافظة فاخرة، مع خيار الدفع المصري الإلكتروني أو عند الاستلام.',
  },
  {
    num: '٠٤',
    title: 'الاسترجاع والتعقيم بالبخار علينا',
    desc: 'بعد تألقكِ في المناسبة، نستلم الفستان ونعيد مبلغ التأمين فوراً بالكامل دون أي مصاريف تنظيف.',
  },
];

export const EgyptianExperienceSection: React.FC<EgyptianExperienceSectionProps> = ({
  prefillDressName,
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState(ATELIERS[0].id);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [fittingDate, setFittingDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [fittingSlot, setFittingSlot] = useState('٠٤:٠٠ عصراً');
  const [dressNote, setDressNote] = useState(prefillDressName || '');
  const [formError, setFormError] = useState('');
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  useEffect(() => {
    if (prefillDressName) {
      setDressNote(prefillDressName);
      setBookingRef(null);
    }
  }, [prefillDressName]);

  const activeBranch = ATELIERS.find((a) => a.id === selectedBranchId) || ATELIERS[0];

  const handleFittingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = clientPhone.replace(/\s|-/g, '');
    if (clientName.trim().length < 2) {
      setFormError('من فضلكِ أدخلي اسمكِ الكامل.');
      return;
    }
    if (!/^01[0125][0-9]{8}$/.test(cleanedPhone)) {
      setFormError('من فضلكِ أدخلي رقم موبايل مصري صحيح (يبدأ بـ 010 أو 011 أو 012 أو 015).');
      return;
    }
    setFormError('');
    const code = `FIT-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingRef(code);
  };

  return (
    <>
      {/* Section 1: Editorial 4-Step Rental Guide */}
      <section
        id="how-it-works"
        className="bg-[#EFEBE4]/70 border-t border-[#DDD5C9] py-16 md:py-24 px-5 md:px-10 lg:px-12"
      >
        <div className="max-w-[1340px] mx-auto">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-wide text-[#7F6743]">
              تجربة تأجير مريحة وشفافة في مصر
            </p>
            <h2 className="font-ruqaa mt-2 text-3xl sm:text-4xl md:text-5xl font-bold text-[#1A1716] leading-snug text-balance">
              أربع خطوات بسيطة نحو إطلالتكِ المثالية
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="pt-6 border-t border-[#C9C0B3] flex flex-col justify-between"
              >
                <div>
                  <span className="font-ruqaa text-3xl font-bold text-[#7F6743] leading-none">
                    {step.num}
                  </span>
                  <h3 className="font-ruqaa mt-4 text-2xl font-bold text-[#1A1716] leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5A5148]">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Egyptian Ateliers & Free Fitting Booking */}
      <section
        id="ateliers"
        className="bg-[#FAF7F2] border-t border-[#DDD5C9] py-16 md:py-24 px-5 md:px-10 lg:px-12"
      >
        <div className="max-w-[1340px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Branches List */}
          <div className="lg:col-span-6">
            <p className="text-xs font-bold tracking-wide text-[#7F6743]">
              فروع دار فيريل في مصر
            </p>
            <h2 className="font-ruqaa mt-2 text-3xl sm:text-4xl md:text-5xl font-bold text-[#1A1716] leading-snug text-balance">
              زورينا لبروفة مجانية مع خبيرة الأزياء
            </h2>
            <p className="mt-3 text-sm md:text-[15px] text-[#5A5148] leading-relaxed max-w-xl">
              اختاري أقرب فرع إليكِ لتجربة حتى ٥ فساتين مجاناً في جناح بروفة خاص مع استشارة تنسيق الإكسسوارات والطرحة.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ATELIERS.map((branch) => {
                const active = branch.id === selectedBranchId;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      setSelectedBranchId(branch.id);
                      setBookingRef(null);
                    }}
                    className={`text-right p-5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FDFBF7] border-[#1A1716]'
                        : 'bg-[#FAF7F2] border-[#DDD5C9] hover:border-[#A39C92]'
                    }`}
                  >
                    <div className="font-ruqaa text-xl font-bold text-[#1A1716]">
                      {branch.city}
                    </div>
                    <p className="mt-2 text-xs text-[#5A5148] leading-relaxed flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#7F6743]" />
                      <span>{branch.address}</span>
                    </p>
                    <p className="mt-2 text-xs text-[#746A5E] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-[#7F6743]" />
                      <span>{branch.hours}</span>
                    </p>
                    <p className="mt-1.5 text-xs text-[#746A5E] flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 shrink-0 text-[#7F6743]" />
                      <span dir="ltr">{branch.phone}</span>
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fitting Booking Form */}
          <div className="lg:col-span-6 bg-[#FDFBF7] border border-[#DDD5C9] rounded-xl p-6 md:p-8">
            {bookingRef ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#2E5E4E] mx-auto" strokeWidth={1.6} />
                <h3 className="font-ruqaa mt-4 text-3xl font-bold text-[#1A1716]">
                  تم تأكيد موعد البروفة المجانية
                </h3>
                <p className="mt-2 text-sm text-[#5A5148]">
                  أهلاً بكِ يا {clientName} — سننتظركِ في فرع <strong>{activeBranch.city}</strong>
                </p>
                <div className="mt-5 p-4 rounded-lg bg-[#FAF7F2] border border-[#DDD5C9] text-sm text-[#1A1716] space-y-1.5 tabular-nums">
                  <div>
                    رقم الحجز: <strong dir="ltr">{bookingRef}</strong>
                  </div>
                  <div>
                    الموعد: <strong>{fittingDate}</strong> · الساعة <strong>{fittingSlot}</strong>
                  </div>
                  {dressNote && (
                    <div>
                      الفستان المطلوب: <strong>{dressNote}</strong>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBookingRef(null);
                    setClientName('');
                    setClientPhone('');
                  }}
                  className="mt-6 px-6 py-2.5 rounded-full border border-[#1A1716] text-sm font-medium text-[#1A1716] hover:bg-[#1A1716] hover:text-white transition-colors cursor-pointer"
                >
                  حجز موعد آخر
                </button>
              </div>
            ) : (
              <form onSubmit={handleFittingSubmit} noValidate>
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#ECE6DC]">
                  <div>
                    <h3 className="font-ruqaa text-2xl md:text-3xl font-bold text-[#1A1716]">
                      احجزي بروفة مجانية الآن
                    </h3>
                    <p className="text-xs text-[#746A5E] mt-1">
                      الفرع المختار: {activeBranch.city}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="fit-name" className="block text-xs font-bold text-[#5A5148] mb-1.5">
                      الاسم بالكامل
                    </label>
                    <input
                      id="fit-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="مثال: سلمى أحمد"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                    />
                  </div>

                  <div>
                    <label htmlFor="fit-phone" className="block text-xs font-bold text-[#5A5148] mb-1.5">
                      رقم الموبايل (مصر)
                    </label>
                    <input
                      id="fit-phone"
                      type="tel"
                      dir="ltr"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="010 1234 5678"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-right text-[#1A1716] focus:outline-none focus:border-[#1A1716] tabular-nums"
                    />
                  </div>

                  <div>
                    <label htmlFor="fit-date" className="block text-xs font-bold text-[#5A5148] mb-1.5">
                      يوم البروفة
                    </label>
                    <input
                      id="fit-date"
                      type="date"
                      value={fittingDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setFittingDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716] tabular-nums"
                    />
                  </div>

                  <div>
                    <label htmlFor="fit-slot" className="block text-xs font-bold text-[#5A5148] mb-1.5">
                      الوقت المفضل
                    </label>
                    <select
                      id="fit-slot"
                      value={fittingSlot}
                      onChange={(e) => setFittingSlot(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716] cursor-pointer"
                    >
                      <option value="٠١:٠٠ ظهراً">٠١:٠٠ ظهراً</option>
                      <option value="٠٢:٣٠ عصراً">٠٢:٣٠ عصراً</option>
                      <option value="٠٤:٠٠ عصراً">٠٤:٠٠ عصراً</option>
                      <option value="٠٦:٠٠ مساءً">٠٦:٠٠ مساءً</option>
                      <option value="٠٨:٠٠ مساءً">٠٨:٠٠ مساءً</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="fit-dress" className="block text-xs font-bold text-[#5A5148] mb-1.5">
                    الفستان أو المناسبة (اختياري)
                  </label>
                  <input
                    id="fit-dress"
                    type="text"
                    value={dressNote}
                    onChange={(e) => setDressNote(e.target.value)}
                    placeholder="مثال: فستان اللؤلؤ الحريري للزفاف، أو خطوبة شهر القادم"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#DDD5C9] bg-[#FAF7F2] text-sm text-[#1A1716] focus:outline-none focus:border-[#1A1716]"
                  />
                </div>

                {formError && (
                  <p role="alert" className="mt-3 text-xs font-medium text-[#8E1928]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-6 w-full h-12 rounded-full bg-[#0E0D0C] text-white text-sm font-bold hover:bg-[#2A2623] transition-colors cursor-pointer"
                >
                  تأكيد موعد البروفة المجانية
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Luxury Footer */}
      <footer className="bg-[#EFEBE4] border-t border-[#DDD5C9] py-12 px-5 md:px-10 lg:px-12">
        <div className="max-w-[1340px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <a
              href="#rail"
              className="font-ruqaa text-3xl font-bold text-[#1A1716]"
            >
              دار فيريل
            </a>
            <p className="mt-2 text-xs text-[#6B645B] max-w-md leading-relaxed">
              أتيليه مصري متخصص في تأجير فساتين الزفاف، الخطوبة، السهرة وسواريه المحجبات بأرقى الخامات العالمية وتعديل مقاس مجاني.
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3 text-xs text-[#6B645B]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-medium text-[#1A1716]">
              <span>فودافون كاش</span>
              <span aria-hidden="true" className="text-[#A39C92]">·</span>
              <span>إنستاباي</span>
              <span aria-hidden="true" className="text-[#A39C92]">·</span>
              <span>ميزة / فيزا</span>
              <span aria-hidden="true" className="text-[#A39C92]">·</span>
              <span>فوري</span>
              <span aria-hidden="true" className="text-[#A39C92]">·</span>
              <span>الدفع عند الاستلام</span>
            </div>
            <div className="flex items-center gap-4">
              <a href="#rail" className="hover:text-[#1A1716] transition-colors">الشماعة الذهبية</a>
              <a href="#catalog" className="hover:text-[#1A1716] transition-colors">كل الفساتين</a>
              <a href="#how-it-works" className="hover:text-[#1A1716] transition-colors">طريقة التأجير</a>
              <a href="#ateliers" className="hover:text-[#1A1716] transition-colors">فروع مصر</a>
            </div>
            <p className="text-[#8A7F72]">
              © ٢٠٢٦ دار فيريل لتأجير الفساتين — جميع الحقوق محفوظة في جمهورية مصر العربية.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

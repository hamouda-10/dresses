export type SheetView = 'side' | 'front' | 'back';

const RAW_SHEETS: Record<SheetView, string> = {
  side: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115504_3ab92758-5854-4a1c-85db-ff8efd929e86.png',
  front: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115743_54dc8c72-0be0-4858-bd0c-10ecb399c16c.png',
  back: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261113_115613_7d45aea6-1bea-41ff-b878-72d7c8bcb9da.png',
};

export const SHEET_URLS: Record<SheetView, string> = {
  side: `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(RAW_SHEETS.side)}&w=1360&q=85`,
  front: `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(RAW_SHEETS.front)}&w=1360&q=85`,
  back: `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(RAW_SHEETS.back)}&w=1360&q=85`,
};

// [y, h, hookX] in sheet pixels (1360 x 2048)
export const CROP: Record<SheetView, [number, number, number][]> = {
  side: [
    [44, 619, 185],
    [45, 860, 514],
    [45, 876, 834],
    [45, 606, 1169],
    [1024, 937, 177],
    [1024, 936, 511],
    [1024, 907, 825],
    [1024, 962, 1166],
  ],
  front: [
    [79, 552, 175],
    [76, 900, 511],
    [76, 913, 848],
    [80, 550, 1179],
    [1024, 936, 177],
    [1024, 940, 513],
    [1024, 894, 851],
    [1024, 938, 1185],
  ],
  back: [
    [76, 515, 176],
    [60, 890, 508],
    [60, 901, 845],
    [76, 520, 1180],
    [1026, 931, 175],
    [1026, 929, 508],
    [1024, 901, 845],
    [1024, 934, 1184],
  ],
};

export type DressCategory =
  | 'all'
  | 'wedding'
  | 'engagement'
  | 'evening'
  | 'hijab'
  | 'katb-ketab'
  | 'henna'
  | 'tailoring';

export type ColorGroup =
  | 'all'
  | 'ivory'
  | 'champagne'
  | 'oxblood'
  | 'noir'
  | 'emerald'
  | 'taupe';

export interface DressItem {
  id: string;
  k: number; // 0..7 index into CROP
  name: string;
  subtitle: string;
  category: Exclude<DressCategory, 'all'>;
  categoryLabel: string;
  colorName: string;
  colorHex: string;
  colorGroup: Exclude<ColorGroup, 'all'>;
  price3Days: number; // EGP
  deposit: number; // Refundable deposit EGP
  fabric: string;
  sizes: string[];
  colorFilter?: string;
  description: string;
  featured?: boolean;
}

export const CATEGORIES: { id: DressCategory; label: string }[] = [
  { id: 'all', label: 'جميع الفساتين' },
  { id: 'wedding', label: 'فساتين زفاف' },
  { id: 'engagement', label: 'فساتين خطوبة' },
  { id: 'evening', label: 'فساتين سهرة' },
  { id: 'hijab', label: 'سواريه محجبات' },
  { id: 'katb-ketab', label: 'فساتين كتب كتاب' },
  { id: 'henna', label: 'فساتين حنة' },
  { id: 'tailoring', label: 'بدل سهرة وكوكتيل' },
];

export const COLOR_GROUPS: { id: ColorGroup; label: string; hex: string }[] = [
  { id: 'all', label: 'كل الألوان', hex: 'transparent' },
  { id: 'ivory', label: 'عاجي ولؤلؤي', hex: '#F3ECE0' },
  { id: 'champagne', label: 'شامبانيا وذهبي', hex: '#D8BE9A' },
  { id: 'oxblood', label: 'عنابي وقرمزي', hex: '#6B1F2A' },
  { id: 'noir', label: 'أسود نوار', hex: '#1C1918' },
  { id: 'emerald', label: 'زمردي وملكي', hex: '#1E4D42' },
  { id: 'taupe', label: 'توب وكشمير', hex: '#9A8B7A' },
];

export const DRESS_CATALOG: DressItem[] = [
  {
    id: 'pearl-wedding-gown',
    k: 5,
    name: 'فستان اللؤلؤ الحريري للزفاف',
    subtitle: 'حرير طبيعي انسيابي بلون اللؤلؤ العاجي',
    category: 'wedding',
    categoryLabel: 'فساتين زفاف',
    colorName: 'لؤلؤي عاجي',
    colorHex: '#F4EFE6',
    colorGroup: 'ivory',
    price3Days: 4800,
    deposit: 2000,
    fabric: 'حرير إيطالي طبيعي ١٠٠٪',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'تصميم زفاف ناعم مستوحى من الأناقة الباريسية الهادئة بقصة انسيابية تبرز الرشاقة ولمعان لؤلؤي راقٍ طوال الحفل.',
    featured: true,
  },
  {
    id: 'oxblood-satin-royal',
    k: 7,
    name: 'فستان الستان الملكي العنابي',
    subtitle: 'ستان دوشيس فاخر بتنورة طويلة واسعة',
    category: 'evening',
    categoryLabel: 'فساتين سهرة',
    colorName: 'عنابي داكن',
    colorHex: '#5F1A24',
    colorGroup: 'oxblood',
    price3Days: 3200,
    deposit: 1500,
    fabric: 'ستان دوشيس ثقيل فاخر',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    description: 'فستان سهرة ملكي بطول كامل وتنورة درامية واسعة تمنحكِ حضوراً استثنائياً في الأفراح والحفلات الكبرى.',
    featured: true,
  },
  {
    id: 'champagne-engagement-slip',
    k: 4,
    name: 'فستان شامبانيا حرير للخطوبة',
    subtitle: 'قصة مائلة على القماش بلون الشامبانيا الدافئ',
    category: 'engagement',
    categoryLabel: 'فساتين خطوبة',
    colorName: 'شامبانيا ذهبي',
    colorHex: '#D9C3A3',
    colorGroup: 'champagne',
    price3Days: 2950,
    deposit: 1200,
    fabric: 'حرير ساتان فرنسي ناعم',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'انسيابية فائقة ولون شامبانيا يعكس الإضاءة الدافئة برقي، مثالي لحفلات الخطوبة العائلية والقاعات المفتوحة.',
    featured: true,
  },
  {
    id: 'ivory-katb-ketab-coat',
    k: 1,
    name: 'فستان معطف عاجي لكتب الكتاب',
    subtitle: 'قصة محتشمة أنيقة بحزام خصر متقن',
    category: 'katb-ketab',
    categoryLabel: 'فساتين كتب كتاب',
    colorName: 'عاجي كريمي',
    colorHex: '#EDE6D9',
    colorGroup: 'ivory',
    price3Days: 2650,
    deposit: 1200,
    fabric: 'كريب ملكي مبطن بحرير',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'إطلالة كتب كتاب راقية ومحتشمة بتفصيل معماري وحزام يحدد الخصر بنعومة، مناسبة للمحجبات وغير المحجبات.',
    featured: true,
  },
  {
    id: 'oxblood-silk-evening',
    k: 2,
    name: 'فستان حرير عنابي للسهرات',
    subtitle: 'قصة طويلة رشيقة بحمالات رفيعة',
    category: 'evening',
    categoryLabel: 'فساتين سهرة',
    colorName: 'عنابي نبيتي',
    colorHex: '#6E1E2B',
    colorGroup: 'oxblood',
    price3Days: 2450,
    deposit: 1000,
    fabric: 'حرير شارموز إيطالي',
    sizes: ['XS', 'S', 'M', 'L'],
    description: 'فستان سهرة أنثوي ناعم بدرجة العنابي الغنية، مصمم ليتحرك بخفة وأناقة في أمسيات القاهرة والسهرات الخاصة.',
    featured: true,
  },
  {
    id: 'taupe-hijab-belted',
    k: 6,
    name: 'فستان سواريه محجبات توب بحزام',
    subtitle: 'تصميم محتشم بأكمام كاملة وتنورة انسيابية',
    category: 'hijab',
    categoryLabel: 'سواريه محجبات',
    colorName: 'توب رملي',
    colorHex: '#9A8B7A',
    colorGroup: 'taupe',
    price3Days: 2550,
    deposit: 1000,
    fabric: 'كريب حريري فاخر مبطن',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'تصميم مصري فاخر مخصص للمحجبات يجمع بين الاحتشام الكامل والفخامة الهادئة مع حزام خصر متناسق.',
    featured: true,
  },
  {
    id: 'noir-tailored-blazer',
    k: 0,
    name: 'بليزر سهرة نوار مفصل',
    subtitle: 'تفصيل كلاسيكي أسود لأمسيات الكوكتيل',
    category: 'tailoring',
    categoryLabel: 'بدل سهرة وكوكتيل',
    colorName: 'أسود نوار',
    colorHex: '#1C1918',
    colorGroup: 'noir',
    price3Days: 1850,
    deposit: 900,
    fabric: 'صوف إيطالي بارد ببطانة حرير',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'قطعة كوتور مفصلة بدقة فائقة لحفلات الاستقبال والسهرات الرسمية، تمنحكِ حضوراً عصرياً جريئاً.',
  },
  {
    id: 'taupe-wool-blazer',
    k: 3,
    name: 'بليزر كشمير توب للكوكتيل',
    subtitle: 'تفصيل ناعم بلون التوب الدافئ',
    category: 'tailoring',
    categoryLabel: 'بدل سهرة وكوكتيل',
    colorName: 'توب كشميري',
    colorHex: '#A7998A',
    colorGroup: 'taupe',
    price3Days: 1750,
    deposit: 900,
    fabric: 'كشمير مخلوط بصوف ناعم',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    description: 'خيار أنيق ومختلف لحفلات الخطوبة النهارية والسهرات العائلية الراقية بلمسة أوروبية هادئة.',
  },
  {
    id: 'emerald-royal-hijab-gown',
    k: 6,
    name: 'فستان الزمرد الملكي للمحجبات',
    subtitle: 'لون أخضر زمردي فاخر بقصة محتشمة طويلة',
    category: 'hijab',
    categoryLabel: 'سواريه محجبات',
    colorName: 'زمردي ملكي',
    colorHex: '#1F5647',
    colorGroup: 'emerald',
    price3Days: 2900,
    deposit: 1200,
    fabric: 'كريب ساتان فاخر',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colorFilter: 'hue-rotate(128deg) saturate(1.85) brightness(0.76)',
    description: 'إطلالة سواريه محجبات بلون الزمرد الغني، مثالية لوصيفات العروس وأم العروس في حفلات الزفاف الكبرى.',
  },
  {
    id: 'sapphire-engagement-gown',
    k: 7,
    name: 'فستان الياقوت الأزرق للخطوبة',
    subtitle: 'تنورة ملكية فاخرة بدرجة الأزرق الليلي',
    category: 'engagement',
    categoryLabel: 'فساتين خطوبة',
    colorName: 'أزرق ياقوتي',
    colorHex: '#1E3557',
    colorGroup: 'emerald',
    price3Days: 3450,
    deposit: 1500,
    fabric: 'ستان دوشيس ملكي',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'hue-rotate(215deg) saturate(1.35) brightness(0.92)',
    description: 'فستان خطوبة ملكي بلون الياقوت الساحر يلفت الأنظار في القاعات الفندقية والتصوير الليلي.',
  },
  {
    id: 'henna-crimson-royal',
    k: 7,
    name: 'فستان ليلة الحنة القرمزي الملكي',
    subtitle: 'قرمزي متوهج بتنورة واسعة مفعمة بالحيوية',
    category: 'henna',
    categoryLabel: 'فساتين حنة',
    colorName: 'قرمزي ملكي',
    colorHex: '#8E1928',
    colorGroup: 'oxblood',
    price3Days: 3100,
    deposit: 1400,
    fabric: 'ستان حريري لامع فاخر',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colorFilter: 'saturate(1.45) brightness(1.08)',
    description: 'مصمم خصيصاً لبهجة ليلة الحنة المصرية، بلون قرمزي دافئ وحركة تنورة مبهجة مثالية للرقص والتصوير.',
  },
  {
    id: 'rose-gold-engagement',
    k: 4,
    name: 'فستان الروز جولد للخطوبة',
    subtitle: 'درجة وردية ذهبية دافئة بقصة ناعمة',
    category: 'engagement',
    categoryLabel: 'فساتين خطوبة',
    colorName: 'روز جولد',
    colorHex: '#D7AFA8',
    colorGroup: 'champagne',
    price3Days: 2850,
    deposit: 1200,
    fabric: 'حرير طبيعي بلمعة دافئة',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'hue-rotate(-24deg) saturate(1.35) brightness(1.01)',
    description: 'درجة الروز جولد الأكثر طلباً في حفلات الخطوبة في مصر، تمنح البشرة إشراقة ناعمة في ضوء النهار والمساء.',
  },
  {
    id: 'katb-ketab-ivory-silk',
    k: 5,
    name: 'فستان كتب كتاب أوف وايت ناعم',
    subtitle: 'حرير ناصع ببريق خفيف لصباح كتب الكتاب',
    category: 'katb-ketab',
    categoryLabel: 'فساتين كتب كتاب',
    colorName: 'أوف وايت ناصع',
    colorHex: '#FBF8F1',
    colorGroup: 'ivory',
    price3Days: 2400,
    deposit: 1000,
    fabric: 'حرير طبيعي مبطن بالكامل',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'brightness(1.05) contrast(0.98)',
    description: 'بساطة ملكية لحفل عقد القران وجلسات التصوير النهارية في المسجد أو الحديقة، خفيف ومريح لساعات طويلة.',
  },
  {
    id: 'wedding-champagne-atelier',
    k: 1,
    name: 'فستان زفاف عاجي بأكمام ملكية',
    subtitle: 'تصميم زفاف محتشم بحزام حريري ناعم',
    category: 'wedding',
    categoryLabel: 'فساتين زفاف',
    colorName: 'أبيض عاجي',
    colorHex: '#F5F0E6',
    colorGroup: 'ivory',
    price3Days: 5200,
    deposit: 2500,
    fabric: 'كريب فرنسي وستان ملكي',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colorFilter: 'brightness(1.06) saturate(0.82)',
    description: 'فستان زفاف محتشم بأكمام طويلة وقصة ملكية راقية للعروس المحجبة أو الباحثة عن أناقة كلاسيكية خالدة.',
  },
  {
    id: 'emerald-silk-evening',
    k: 2,
    name: 'فستان سهرة زمردي حريري',
    subtitle: 'قصة طويلة رشيقة بلون الزمرد الداكن',
    category: 'evening',
    categoryLabel: 'فساتين سهرة',
    colorName: 'زمردي داكن',
    colorHex: '#184A3E',
    colorGroup: 'emerald',
    price3Days: 2600,
    deposit: 1100,
    fabric: 'حرير شارموز طبيعي',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'hue-rotate(155deg) saturate(1.15) brightness(0.94)',
    description: 'أناقة هادئة بدرجة الأخضر الزمردي الفاخر التي تناسب جميع درجات البشرة في حفلات الزفاف المسائية.',
  },
  {
    id: 'henna-gold-champagne',
    k: 4,
    name: 'فستان الحنة الذهبي الشامبانيا',
    subtitle: 'توهج ذهبي ناعم وحركة انسيابية خفيفة',
    category: 'henna',
    categoryLabel: 'فساتين حنة',
    colorName: 'ذهبي شامبانيا',
    colorHex: '#D8B275',
    colorGroup: 'champagne',
    price3Days: 2700,
    deposit: 1100,
    fabric: 'حرير لامع فاخر',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'saturate(1.65) brightness(0.98) sepia(0.18)',
    description: 'إطلالة ذهبية دافئة لليلة الحنة، خفيفة الوزن وتمنحكِ حرية كاملة في الحركة والاحتفال مع صديقاتكِ.',
  },
  {
    id: 'hijab-oxblood-cape',
    k: 6,
    name: 'فستان سواريه محجبات عنابي دافئ',
    subtitle: 'تفصيل محتشم بلون عنابي راقٍ مع حزام',
    category: 'hijab',
    categoryLabel: 'سواريه محجبات',
    colorName: 'عنابي دافئ',
    colorHex: '#6F2A33',
    colorGroup: 'oxblood',
    price3Days: 2750,
    deposit: 1100,
    fabric: 'كريب ملكي ثقيل',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colorFilter: 'hue-rotate(-38deg) saturate(1.7) brightness(0.78)',
    description: 'فستان محجبات فاخر بلون عنابي ملكي يبرز فخامة الإطلالة مع تغطية كاملة وبطانة ناعمة غير شفافة.',
  },
  {
    id: 'noir-evening-gown',
    k: 7,
    name: 'فستان السهرة الأسود الملكي',
    subtitle: 'فخامة الأسود النوار بقصة طويلة مهيبة',
    category: 'evening',
    categoryLabel: 'فساتين سهرة',
    colorName: 'أسود نوار',
    colorHex: '#181616',
    colorGroup: 'noir',
    price3Days: 3350,
    deposit: 1500,
    fabric: 'ستان ومخمل حريري',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colorFilter: 'saturate(0.1) brightness(0.76) contrast(1.18)',
    description: 'سيد الألوان في السهرات الكبرى؛ تصميم أسود ملكي طويل ينسدل بانسيابية آسرة ويلائم أرقى المجوهرات.',
  },
  {
    id: 'wedding-pearl-grace',
    k: 5,
    name: 'فستان زفاف ناعم بحمالات حرير',
    subtitle: 'تصميم زفاف عصري للحفلات المفتوحة والبحر',
    category: 'wedding',
    categoryLabel: 'فساتين زفاف',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F7F3EB',
    colorGroup: 'ivory',
    price3Days: 4400,
    deposit: 1800,
    fabric: 'حرير طبيعي مزدوج الطبقات',
    sizes: ['XS', 'S', 'M', 'L'],
    colorFilter: 'brightness(1.03) saturate(0.85)',
    description: 'خيار العروس العصرية لحفلات الزفاف في الساحل الشمالي والجونة والحدائق المفتوحة بخفة ورقي استثنائي.',
  },
  {
    id: 'tailoring-midnight-suit',
    k: 0,
    name: 'طقم بليزر كحلي ليلي للسهرات',
    subtitle: 'تفصيل إيطالي حاد بلون كحلي ملكي',
    category: 'tailoring',
    categoryLabel: 'بدل سهرة وكوكتيل',
    colorName: 'كحلي ليلي',
    colorHex: '#1D2940',
    colorGroup: 'noir',
    price3Days: 1950,
    deposit: 900,
    fabric: 'صوف إيطالي فاخر بياقة ساتان',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colorFilter: 'hue-rotate(195deg) saturate(1.4) brightness(1.04)',
    description: 'بدلة سهرة أنيقة ومميزة لحفلات العشاء والخطوبة الرسمية بلمسة عصرية راقية.',
  },
];

// 24 lush hanging pieces on the curved gold rail (First interface packed with dresses!)
export const RAIL_DRESS_IDS: string[] = [
  'noir-tailored-blazer',
  'ivory-katb-ketab-coat',
  'oxblood-silk-evening',
  'taupe-wool-blazer',
  'champagne-engagement-slip',
  'pearl-wedding-gown',
  'emerald-royal-hijab-gown',
  'oxblood-satin-royal',
  'sapphire-engagement-gown',
  'rose-gold-engagement',
  'taupe-hijab-belted',
  'henna-crimson-royal',
  'katb-ketab-ivory-silk',
  'noir-evening-gown',
  'wedding-champagne-atelier',
  'emerald-silk-evening',
  'henna-gold-champagne',
  'hijab-oxblood-cape',
  'tailoring-midnight-suit',
  'wedding-pearl-grace',
  'oxblood-satin-royal',
  'champagne-engagement-slip',
  'ivory-katb-ketab-coat',
  'oxblood-silk-evening',
];

export const RAIL_ITEMS: DressItem[] = RAIL_DRESS_IDS.map((id) => {
  return DRESS_CATALOG.find((d) => d.id === id) || DRESS_CATALOG[0];
});

export const TAG_ROTATIONS = [-5, 4, -3, 6, -4, 3, -6, 4, -3, 5];

export interface RentalDurationOption {
  days: 3 | 5 | 7;
  label: string;
  multiplier: number;
  note: string;
}

export const RENTAL_DURATIONS: RentalDurationOption[] = [
  { days: 3, label: '٣ أيام', multiplier: 1, note: 'السعر الأساسي' },
  { days: 5, label: '٥ أيام', multiplier: 1.25, note: '+٢٥٪ مثالي للسفر' },
  { days: 7, label: '٧ أيام', multiplier: 1.45, note: '+٤٥٪ أسبوع كامل' },
];

export const EGYPT_GOVERNORATES: { name: string; shipping: number; eta: string }[] = [
  { name: 'القاهرة', shipping: 0, eta: 'توصيل خلال ٢٤ ساعة (أو استلام من الأتيليه)' },
  { name: 'الجيزة', shipping: 0, eta: 'توصيل خلال ٢٤ ساعة (أو استلام من الشيخ زايد)' },
  { name: 'الإسكندرية', shipping: 95, eta: 'توصيل خلال ٢٤–٤٨ ساعة (أو استلام من سموحة)' },
  { name: 'القليوبية', shipping: 85, eta: 'توصيل خلال ٢٤–٤٨ ساعة' },
  { name: 'الدقهلية (المنصورة)', shipping: 110, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'الغربية (طنطا)', shipping: 110, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'الشرقية (الزقازيق)', shipping: 110, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'بورسعيد', shipping: 120, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'الإسماعيلية', shipping: 115, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'السويس', shipping: 115, eta: 'توصيل خلال ٤٨ ساعة' },
  { name: 'البحر الأحمر (الغردقة / الجونة)', shipping: 160, eta: 'توصيل خلال ٤٨–٧٢ ساعة' },
  { name: 'جنوب سيناء (شرم الشيخ)', shipping: 165, eta: 'توصيل خلال ٤٨–٧٢ ساعة' },
  { name: 'أسيوط', shipping: 145, eta: 'توصيل خلال ٤٨–٧٢ ساعة' },
  { name: 'المنيا', shipping: 140, eta: 'توصيل خلال ٤٨–٧٢ ساعة' },
];

export const ATELIERS = [
  {
    id: 'zamalek',
    city: 'القاهرة — الزمالك',
    address: '١٨ شارع البرازيل، بجوار ساقية الصاوي، الزمالك',
    hours: 'يومياً من ١٢ ظهراً حتى ١٠ مساءً',
    phone: '0100 842 9101',
  },
  {
    id: 'new-cairo',
    city: 'القاهرة الجديدة — التجمع الخامس',
    address: 'كابيتال بيزنس بارك، شارع التسعين الشمالي، التجمع الخامس',
    hours: 'يومياً من ١٢ ظهراً حتى ١١ مساءً',
    phone: '0100 842 9102',
  },
  {
    id: 'zayed',
    city: 'الجيزة — الشيخ زايد',
    address: 'أركان بلازا، الدور الثاني، بوابة ٣، الشيخ زايد',
    hours: 'يومياً من ١ ظهراً حتى ١١ مساءً',
    phone: '0100 842 9103',
  },
  {
    id: 'alex',
    city: 'الإسكندرية — سموحة',
    address: '٤٢ شارع فوزي معاذ، أمام نادي سموحة، الإسكندرية',
    hours: 'يومياً من ١٢ ظهراً حتى ١٠ مساءً',
    phone: '0100 842 9104',
  },
];

export function calcRentalPrice(base3Days: number, days: 3 | 5 | 7): number {
  const opt = RENTAL_DURATIONS.find((d) => d.days === days);
  const raw = base3Days * (opt ? opt.multiplier : 1);
  return Math.round(raw / 50) * 50;
}

export function formatEGP(amount: number): string {
  return `${amount.toLocaleString('ar-EG')} ج.م`;
}

export function formatShortEGP(amount: number): string {
  return `${amount.toLocaleString('ar-EG')} ج.م`;
}

// Preload all 3 product sheets once
const sheetPromises: Partial<Record<SheetView, Promise<boolean>>> = {};

export function preloadSheet(view: SheetView): Promise<boolean> {
  if (!sheetPromises[view]) {
    sheetPromises[view] = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(() => resolve(true)).catch(() => resolve(true));
        } else {
          resolve(true);
        }
      };
      img.onerror = () => resolve(false);
      img.src = SHEET_URLS[view];
    });
  }
  return sheetPromises[view]!;
}

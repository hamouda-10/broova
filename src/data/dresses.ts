import { GridQuadrant, WhitenMode } from '../utils/portraitProcessor';

export type DressCategory =
  | 'ballgown'
  | 'lace_royal'
  | 'satin_minimal'
  | 'a_line_tulle'
  | 'mermaid_bridal'
  | 'katb_ketab';

export type DressColorGroup = 'pure_white' | 'ivory' | 'pearl_white';

export type DressFabric =
  | 'دانتيل فرنسي'
  | 'تل ملكي فاخر'
  | 'ساتان دوتشيس'
  | 'شيفون وحرير'
  | 'جوبير ولؤلؤ';

export type DressSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type RentalDuration = 3 | 5 | 7;

export interface FaceBlurBox {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

export interface DressItem {
  id: string;
  railIndex?: number; // 0..9 — first 10 also hang as modest long-sleeve white gowns on wire hangers!
  name: string;
  subtitle: string;
  silhouette: string;
  priceEgp: number;
  depositEgp: number;
  retailValueEgp: number;
  category: DressCategory;
  categoryLabel: string;
  colorName: string;
  colorHex: string;
  colorGroup: DressColorGroup;
  fabric: DressFabric;
  description: string;
  fabricAndFit: string;
  sizes: DressSize[];
  isPopular?: boolean;
  photoBg: string;
  editorialImage: string;
  gridQuadrant?: GridQuadrant;
  gridHasCrosshair?: boolean;
  whitenMode?: WhitenMode;
  flipX?: boolean;
  faceBlurBox: FaceBlurBox;
}

export interface BagItem {
  bagItemId: string;
  dress: DressItem;
  size: DressSize;
  eventDate: string;
  duration: RentalDuration;
  deliveryMode: 'delivery' | 'zamalek' | 'tagamoa';
  rentalPriceEgp: number;
  depositEgp: number;
}

export function higgsUrl(rawUrl: string, w: number, q = 85): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${w}&q=${q}`;
}

export const RAW_ASSETS = {
  plate:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261114_132815_809092cb-b72d-4f4f-b41c-c1d24681acef.png',
  rail:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261114_132917_2cb0e896-2d1e-4f5b-a87a-dfee64cda3d0.png',
  bag:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261114_134055_faa0ec42-af98-4a01-80bc-75e40bdfc913.png',
};

export const HOOK_Y = 291;
export const RAIL_L = 326;
export const RAIL_W = 1004;
export const FLOOR_Y = 836;

const G1 = '/src/assets/images/hijab_bride_white_grid_1_1795743896922.jpg';
const G2 = '/src/assets/images/hijab_bride_white_grid_2_1795743953938.jpg';
const G3 = '/src/assets/images/hijab_bride_white_grid_3_1795743953199.jpg';
const G4 = '/src/assets/images/hijab_bride_white_grid_4_1795743989387.jpg';

export const CATEGORY_OPTIONS: { id: 'all' | DressCategory; label: string }[] = [
  { id: 'all', label: 'كل فساتين الزفاف (٣٠)' },
  { id: 'ballgown', label: 'زفاف سندريلا ومنفوش' },
  { id: 'lace_royal', label: 'زفاف دانتيل فرنسي' },
  { id: 'satin_minimal', label: 'زفاف ساتان ملكي' },
  { id: 'a_line_tulle', label: 'زفاف تل وورود' },
  { id: 'mermaid_bridal', label: 'زفاف سمكة وترامبيت' },
  { id: 'katb_ketab', label: 'زفاف كاب وكتب كتاب' },
];

export const COLOR_OPTIONS: { id: 'all' | DressColorGroup; label: string; hex: string }[] = [
  { id: 'all', label: 'كل الدرجات البيضاء', hex: '#F6F1EC' },
  { id: 'pure_white', label: 'أبيض ناصع', hex: '#FFFFFF' },
  { id: 'ivory', label: 'أبيض عاجي', hex: '#F7F1E7' },
  { id: 'pearl_white', label: 'أبيض لؤلؤي', hex: '#F3ECE5' },
];

export const FABRIC_OPTIONS: ('all' | DressFabric)[] = [
  'all',
  'دانتيل فرنسي',
  'تل ملكي فاخر',
  'ساتان دوتشيس',
  'شيفون وحرير',
  'جوبير ولؤلؤ',
];

export const SIZE_OPTIONS: DressSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const DURATION_MULTIPLIERS: Record<RentalDuration, { label: string; mult: number; note: string }> = {
  3: { label: '٣ أيام', mult: 1, note: 'السعر الأساسي' },
  5: { label: '٥ أيام', mult: 1.25, note: '+٢٥٪ للمناسبات خارج القاهرة' },
  7: { label: 'أسبوع كامل', mult: 1.45, note: '+٤٥٪ شامل التمديد' },
};

export const EGYPT_GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'القليوبية',
  'الشرقية',
  'الدقهلية',
  'الغربية',
  'المنوفية',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'دمياط',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'الأقصر',
  'أسوان',
  'البحر الأحمر (الغردقة)',
  'جنوب سيناء (شرم الشيخ)',
  'مطروح (الساحل الشمالي)',
];

// ================= 30 MODEST HIJABI PURE-WHITE WEDDING DRESSES =================
// All 30 displayed in the EXACT same warm creamy plaster studio style with tight seamless oval face blur!
// First 10 also match 1-to-1 with the 10 modest long-sleeve pure white wedding gowns hanging on the boutique rail.

export const DRESSES: DressItem[] = [
  // ============== 1–10: MATCHED 1-TO-1 WITH THE 10 MODEST WHITE RAIL HANGERS ==============
  {
    id: 'bridal-royal-lace',
    railIndex: 0,
    name: 'دانتيل اللؤلؤ الملكي',
    subtitle: 'فستان زفاف أبيض دانتيل فرنسي بأكمام طويلة وياقة محتشمة وطرحة كاتدرائية',
    silhouette: 'A-Line دانتيل فرنسي',
    priceEgp: 5400,
    depositEgp: 2200,
    retailValueEgp: 42000,
    category: 'lace_royal',
    categoryLabel: 'زفاف دانتيل فرنسي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'دانتيل فرنسي',
    description:
      'فستان زفاف ملكي محتشم مصمم خصيصاً للعروس المحجبة من الدانتيل الفرنسي الفاخر المطرز يدوياً بحبات اللؤلؤ مع أكمام كاملة وتنورة تل انسيابية.',
    fabricAndFit:
      'دانتيل فرنسي أصلي · بطانة قطنية ناعمة ومريحة طوال الفرح · يشمل الطرحة الملكية والبروفة المجانية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    isPopular: true,
    photoBg: '#EEDCCF',
    editorialImage: '/src/assets/images/hijab_wedding_royal_lace_1795741764839.jpg',
    faceBlurBox: { leftPct: 43.8, topPct: 8.6, widthPct: 9.8, heightPct: 9.6 },
  },
  {
    id: 'bridal-cinderella-tulle',
    railIndex: 1,
    name: 'سندريلا القصر الأبيض',
    subtitle: 'فستان زفاف منفوش ملكي للمحجبات بتطريز كريستال وطرحة مطرزة الحواف',
    silhouette: 'سندريلا منفوش (Ballgown)',
    priceEgp: 6800,
    depositEgp: 2800,
    retailValueEgp: 58000,
    category: 'ballgown',
    categoryLabel: 'زفاف سندريلا ومنفوش',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف سندريلا منفوش بكورساج محتشم مطرز بالكامل بالكريستال واللؤلؤ وأكمام طويلة فاخرة مع طبقات تل ملكي وطرحة طويلة.',
    fabricAndFit:
      '٨ طبقات تل حريري فاخر مع جيبونة مدمجة · أكمام كاملة محتشمة · يشمل الطرحة والتنظيف الجاف.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isPopular: true,
    photoBg: '#E4D5C8',
    editorialImage: '/src/assets/images/hijab_wedding_princess_ballgown_1795741766576.jpg',
    faceBlurBox: { leftPct: 44.5, topPct: 14.3, widthPct: 9.2, heightPct: 9.2 },
  },
  {
    id: 'bridal-duchess-satin',
    railIndex: 2,
    name: 'ساتان الفجر الملكي',
    subtitle: 'فستان زفاف ساتان دوتشيس أبيض بأكمام طويلة وذيل مطرز باللؤلؤ',
    silhouette: 'ساتان ملكي بذيل طويل',
    priceEgp: 5800,
    depositEgp: 2400,
    retailValueEgp: 46000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'ساتان دوتشيس',
    description:
      'فستان زفاف راقٍ للمحجبات من ساتان الدوتشيس الأبيض الفاخر بقَصّة ملكية نظيفة، صدر وأكمام كاملة مزينة بتطريز لؤلؤي ناعم مع ذيل أنيق.',
    fabricAndFit:
      'ساتان دوتشيس إيطالي كثيف غير شفاف · خصر محدد ناعم · يشمل طرحة تول ناعمة وبروفة تعديل مقاس.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    isPopular: true,
    photoBg: '#EBDDD1',
    editorialImage: '/src/assets/images/hijab_wedding_satin_minimal_1795741770280.jpg',
    faceBlurBox: { leftPct: 55.2, topPct: 15.0, widthPct: 8.8, heightPct: 9.2 },
  },
  {
    id: 'bridal-katb-ketab-cape',
    railIndex: 3,
    name: 'كاب الياسمين الأبيض',
    subtitle: 'فستان زفاف وكتب كتاب أبيض عاجي بكاب بليسيه طويل وحزام لؤلؤي',
    silhouette: 'كاب ملكي محتشم',
    priceEgp: 4200,
    depositEgp: 1700,
    retailValueEgp: 32000,
    category: 'katb_ketab',
    categoryLabel: 'زفاف كاب وكتب كتاب',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'ساتان دوتشيس',
    description:
      'إطلالة عرائسية محتشمة ومثالية للزفاف وكتب الكتاب: فستان أبيض عاجي بأكمام كاملة مع كاب شيفون بليسيه منسدل من الكتفين وحزام لؤلؤي.',
    fabricAndFit:
      'كريب ساتان فاخر مع كاب شيفون بليسيه · قَصّة محتشمة وفضفاضة مريحة للتصوير · يشمل الطرحة المتناسقة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    isPopular: true,
    photoBg: '#ECE1D6',
    editorialImage: '/src/assets/images/hijab_katb_ketab_ivory_cape_1795741772886.jpg',
    faceBlurBox: { leftPct: 50.2, topPct: 12.2, widthPct: 8.8, heightPct: 9.2 },
  },
  {
    id: 'bridal-floral-bishop',
    railIndex: 4,
    name: 'ورود التول الباريسي',
    subtitle: 'فستان زفاف أبيض بياقة عالية مطرزة بالورود البارزة وأكمام طويلة',
    silhouette: 'A-Line تول وورود بارزة',
    priceEgp: 5600,
    depositEgp: 2200,
    retailValueEgp: 44000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف رومانسي للمحجبات بتطريز ورود ثلاثية الأبعاد تمتد من الياقة العالية والأكمام الطويلة حتى تنورة التول الخفيفة المزدانة بذيل ناعم.',
    fabricAndFit:
      'تول فرنسي مع أبليكات ورود يدوية · أكمام بأزرار لؤلؤية عند المعصم · مثالي للأوبن إير والقاعات.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_wedding_floral_tulle_1795741773620.jpg',
    faceBlurBox: { leftPct: 43.0, topPct: 9.8, widthPct: 9.8, heightPct: 9.5 },
  },
  {
    id: 'bridal-mikado-bow',
    railIndex: 5,
    name: 'فيونكة الميكادو الملكية',
    subtitle: 'فستان زفاف ميكادو ساتان أبيض ناصع بفيونكة خصر وكسرات ملكية وطرحة لؤلؤية',
    silhouette: 'ساتان ميكادو منفوش',
    priceEgp: 5500,
    depositEgp: 2200,
    retailValueEgp: 45000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'ساتان دوتشيس',
    description:
      'فستان زفاف كلاسيكي فاخر من ساتان الميكادو الأبيض النقي بخصر مزين بفيونكة منحوتة وتنورة بكسرات عريضة متناسقة وطرحة حواف لؤلؤية.',
    fabricAndFit:
      'ساتان ميكادو ثقيل يحافظ على شكل الكسرات · أكمام طويلة محتشمة · يشمل الطرحة والجيبونة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    isPopular: true,
    photoBg: '#E8D9CB',
    editorialImage: G3,
    gridQuadrant: 'br',
    faceBlurBox: { leftPct: 45.2, topPct: 9.6, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-crystal-ballgown',
    railIndex: 6,
    name: 'بريق الكريستال السندريلا',
    subtitle: 'فستان زفاف أبيض مرصّع بالكريستال واللؤلؤ مع تنورة سندريلا واسعة',
    silhouette: 'سندريلا مطرز بالكريستال',
    priceEgp: 6900,
    depositEgp: 2900,
    retailValueEgp: 56000,
    category: 'ballgown',
    categoryLabel: 'زفاف سندريلا ومنفوش',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف سندريلا ساحر للمحجبات مطرز بالكامل بحبات اللؤلؤ والكريستال اللامع من الصدر والأكمام حتى التنورة المنفوشة الواسعة.',
    fabricAndFit:
      'تول لامع مبطن بالكامل · أكمام طويلة مريحة · يشمل الجيبونة الملكية والتنظيف الجاف.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isPopular: true,
    photoBg: '#E8D9CB',
    editorialImage: G2,
    gridQuadrant: 'tr',
    faceBlurBox: { leftPct: 45.0, topPct: 12.0, widthPct: 9.8, heightPct: 9.8 },
  },
  {
    id: 'bridal-chantilly-column',
    railIndex: 7,
    name: 'دانتيل شانتيلي الفيكتوري',
    subtitle: 'فستان زفاف دانتيل فرنسي أبيض عاجي بياقة فيكتورية عالية وأكمام بأزرار',
    silhouette: 'A-Line دانتيل فيكتوري',
    priceEgp: 5300,
    depositEgp: 2100,
    retailValueEgp: 42000,
    category: 'lace_royal',
    categoryLabel: 'زفاف دانتيل فرنسي',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'دانتيل فرنسي',
    description:
      'تصميم زفاف كلاسيكي راقٍ من دانتيل الألنسون الفرنسي بياقة فيكتورية محتشمة وأكمام طويلة بأزرار لؤلؤية وذيل دانتيل ناعم.',
    fabricAndFit:
      'دانتيل فرنسي مبطن بالساتان الناعم · قَصّة انسيابية تبرز أناقة العروس المحجبة · بروفة مجانية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G3,
    gridQuadrant: 'bl',
    faceBlurBox: { leftPct: 44.8, topPct: 9.4, widthPct: 10.2, heightPct: 10.0 },
  },
  {
    id: 'bridal-chiffon-cape',
    railIndex: 8,
    name: 'أجنحة الشيفون الملكي',
    subtitle: 'فستان زفاف شيفون بليسيه أبيض بكاب منسدل من الكتفين وحزام كريستال',
    silhouette: 'كاب شيفون بليسيه',
    priceEgp: 4500,
    depositEgp: 1800,
    retailValueEgp: 35000,
    category: 'katb_ketab',
    categoryLabel: 'زفاف كاب وكتب كتاب',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'شيفون وحرير',
    description:
      'فستان زفاف وكتب كتاب فائق النعومة من الشيفون الحريري المكسّر بأكمام طويلة وكاب منسدل بخفة من الكتفين مع حزام كريستال رقيق.',
    fabricAndFit:
      'شيفون حريري بطبقتين وبطانة كاملة · خفيف ومثالي للحركة والتصوير · يشمل الطرحة المتناسقة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    photoBg: '#E8D9CB',
    editorialImage: G3,
    gridQuadrant: 'tr',
    faceBlurBox: { leftPct: 45.4, topPct: 9.6, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-guipure-lace',
    railIndex: 9,
    name: 'جوبير الملكة بذيل شيفون',
    subtitle: 'فستان زفاف جوبير أبيض بقَصّة ممشوقة وأوفر سكيرت شيفون قابل للإزالة',
    silhouette: 'مستقيم جوبير + ذيل إضافي',
    priceEgp: 5700,
    depositEgp: 2300,
    retailValueEgp: 46000,
    category: 'mermaid_bridal',
    categoryLabel: 'زفاف سمكة وترامبيت',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'جوبير ولؤلؤ',
    description:
      'إطلالتان في فستان واحد للعروس المحجبة: فستان جوبير أبيض متناسق بأكمام طويلة مزود بتنورة خارجية من الشيفون تمنحكِ فخامة الذيل الطويل.',
    fabricAndFit:
      'جوبير فرنسي فاخر + أوفر سكيرت شيفون · خصر محدد وأكمام بأساور لؤلؤية · بروفة مجانية بالزمالك.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G1,
    gridQuadrant: 'bl',
    gridHasCrosshair: true,
    faceBlurBox: { leftPct: 44.8, topPct: 10.6, widthPct: 9.8, heightPct: 9.8 },
  },

  // ============== 11–21: MORE BRAND-NEW NATIVE PURE-WHITE HIJABI DESIGNS ==============
  {
    id: 'bridal-chantilly-veil',
    name: 'شانتيلي الطرحة الكاتدرائية',
    subtitle: 'فستان زفاف دانتيل أبيض ناصع بحزام لؤلؤي وطرحة كاتدرائية طويلة',
    silhouette: 'A-Line دانتيل وطرحة طويلة',
    priceEgp: 5600,
    depositEgp: 2200,
    retailValueEgp: 44000,
    category: 'lace_royal',
    categoryLabel: 'زفاف دانتيل فرنسي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'دانتيل فرنسي',
    description:
      'فستان زفاف أبيض ناصع مغطى بالكامل بدانتيل الشانتيلي الناعم مع حزام لؤلؤي عند الخصر وطرحة كاتدرائية طويلة تنسدل خلف التنورة.',
    fabricAndFit:
      'دانتيل شانتيلي فرنسي · ياقة محتشمة وأكمام طويلة · يشمل الطرحة الكاتدرائية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    isPopular: true,
    photoBg: '#E8D9CB',
    editorialImage: G1,
    gridQuadrant: 'tl',
    gridHasCrosshair: true,
    faceBlurBox: { leftPct: 45.2, topPct: 11.4, widthPct: 9.6, heightPct: 9.8 },
  },
  {
    id: 'bridal-mikado-pleats',
    name: 'بليسيه الميكادو الأرستقراطي',
    subtitle: 'فستان زفاف ساتان ميكادو أبيض بتنورة منفوشة بكسرات عميقة وأكمام ضيقة',
    silhouette: 'منفوش بكسرات ساتان',
    priceEgp: 6100,
    depositEgp: 2500,
    retailValueEgp: 49000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'ساتان دوتشيس',
    description:
      'أناقة ملكية هادئة بلا أي مبالغة: فستان زفاف من ساتان الميكادو الثقيل بصدر أملس وأكمام طويلة محتشمة وتنورة منفوشة بكسرات هندسية فاخرة.',
    fabricAndFit:
      'ساتان ميكادو إيطالي بلمعة راقية · جيبونة داخلية مريحة · مثالي للقاعات الفندقية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    photoBg: '#E8D9CB',
    editorialImage: G1,
    gridQuadrant: 'tr',
    gridHasCrosshair: true,
    faceBlurBox: { leftPct: 45.2, topPct: 11.0, widthPct: 9.6, heightPct: 9.8 },
  },
  {
    id: 'bridal-organza-tiers',
    name: 'طبقات الأورجانزا الحالمة',
    subtitle: 'فستان زفاف أورجانزا أبيض بياقة لؤلؤية وأكمام واسعة وتنورة طبقات',
    silhouette: 'أورجانزا طبقات أميرية',
    priceEgp: 5400,
    depositEgp: 2100,
    retailValueEgp: 43000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف أبيض رومانسي من الأورجانزا الحريرية الخفيفة بثلاث طبقات متدرجة وياقة مرصعة باللؤلؤ وأكمام منتفخة محتشمة.',
    fabricAndFit:
      'أورجانزا حريرية مبطنة بالكامل · أساور لؤلؤية أنيقة · خفيف للغاية ومثالي للأفراح الصيفية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G1,
    gridQuadrant: 'br',
    gridHasCrosshair: true,
    faceBlurBox: { leftPct: 45.2, topPct: 10.6, widthPct: 9.8, heightPct: 9.8 },
  },
  {
    id: 'bridal-high-collar-silk',
    name: 'ياقة الحرير الكلاسيكية',
    subtitle: 'فستان زفاف حرير دوتشيس أبيض بياقة ملكية مرتفعة وأزرار كم وطرحة شفافة',
    silhouette: 'ساتان بياقة ملكية عالية',
    priceEgp: 5900,
    depositEgp: 2400,
    retailValueEgp: 48000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'ساتان دوتشيس',
    description:
      'مستوحى من الأناقة الملكية الأوروبية للمحجبات: فستان ساتان دوتشيس أبيض بياقة مرتفعة أنيقة وأزرار لؤلؤية على المعصم مع طرحة تل طويلة.',
    fabricAndFit:
      'ساتان دوتشيس فاخر غير شفاف · بطانة ناعمة · يشمل الطرحة الملكية الطويلة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G2,
    gridQuadrant: 'tl',
    faceBlurBox: { leftPct: 44.6, topPct: 11.2, widthPct: 10.2, heightPct: 10.0 },
  },
  {
    id: 'bridal-swiss-dot-boho',
    name: 'نقاط التول البوهيمي',
    subtitle: 'فستان زفاف تول سويسري منقّط ودانتيل فرنسي بأكمام فانوس وحزام ساتان',
    silhouette: 'A-Line تول سويسري بوهيمي',
    priceEgp: 4700,
    depositEgp: 1900,
    retailValueEgp: 36000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف رقيق للعروس المحبة للبساطة الرومانسية من التول السويسري المنقط والدانتيل الفرنسي مع أكمام فانوس واسعة وطرحة دانتيل متناسقة.',
    fabricAndFit:
      'تول سويسري ودانتيل ناعم · خفيف ومثالي لحفلات الحدائق والزفاف الصباحي وكتب الكتاب.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G2,
    gridQuadrant: 'bl',
    faceBlurBox: { leftPct: 44.6, topPct: 10.4, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-crepe-drape',
    name: 'كريب الكتف المنسدل',
    subtitle: 'فستان زفاف وكتب كتاب كريب أبيض بقَصّة نحتية وكاب كتف واحد غير متماثل',
    silhouette: 'مستقيم بكاب كتف نحتي',
    priceEgp: 4100,
    depositEgp: 1600,
    retailValueEgp: 31000,
    category: 'katb_ketab',
    categoryLabel: 'زفاف كاب وكتب كتاب',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'شيفون وحرير',
    description:
      'إطلالة عصرية راقية لكتب الكتاب والزفاف الهادي من الكريب الأبيض الفاخر بطية كاب نحتية تنسدل بأناقة على أحد الكتفين مع أكمام كاملة.',
    fabricAndFit:
      'كريب إيطالي ثقيل انسيابي · بطانة كاملة مريحة · قَصّة محتشمة بلمسة فاشون حديثة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G2,
    gridQuadrant: 'br',
    faceBlurBox: { leftPct: 45.0, topPct: 10.4, widthPct: 9.8, heightPct: 10.0 },
  },
  {
    id: 'bridal-ottoman-royal',
    name: 'التطريز السلطاني الملكي',
    subtitle: 'فستان زفاف منفوش بتطريز ملكي بارز على الصدر والأكمام وذيل قاعة فخم',
    silhouette: 'سندريلا سلطاني بذيل ملكي',
    priceEgp: 7200,
    depositEgp: 3000,
    retailValueEgp: 62000,
    category: 'ballgown',
    categoryLabel: 'زفاف سندريلا ومنفوش',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'جوبير ولؤلؤ',
    description:
      'فخامة استثنائية للعروس المحجبة: كورساج وأكمام طويلة مطرزة بزخارف سلطانية بارزة من الخيوط الفضية واللؤلؤ مع تنورة ساتان منفوشة وذيل عريض.',
    fabricAndFit:
      'تطريز يدوي بارز على ساتان ملكي ثقيل · أكمام كاملة مريحة · يشمل الجيبونة والطرحة.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isPopular: true,
    photoBg: '#E8D9CB',
    editorialImage: G3,
    gridQuadrant: 'tl',
    faceBlurBox: { leftPct: 45.6, topPct: 10.2, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-jacquard-brocade',
    name: 'بروكار الجاكار الملكي',
    subtitle: 'فستان زفاف جاكار أبيض بنقش ورود منسوج وياقة عالية وطرحة طويلة',
    silhouette: 'سندريلا جاكار بروكار',
    priceEgp: 6500,
    depositEgp: 2700,
    retailValueEgp: 54000,
    category: 'ballgown',
    categoryLabel: 'زفاف سندريلا ومنفوش',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'ساتان دوتشيس',
    description:
      'قطعة كوتور فاخرة من قماش الجاكار البروكار المنسوج بنقوش زهرية بيضاء ناعمة مع ياقة ملكية مرتفعة وتنورة واسعة مهيبة.',
    fabricAndFit:
      'جاكار بروكار إيطالي أصلي · قوام ثابت وفخم دون ثقل · يشمل الطرحة والجيبونة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G4,
    gridQuadrant: 'tl',
    faceBlurBox: { leftPct: 44.8, topPct: 9.2, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-feather-crepe',
    name: 'ريش السحاب العرائسي',
    subtitle: 'فستان زفاف وكتب كتاب كريب أبيض ناصع مزين بالريش الناعم على الأكمام والحافة',
    silhouette: 'A-Line كريب مع ريش ناعم',
    priceEgp: 4600,
    depositEgp: 1900,
    retailValueEgp: 36000,
    category: 'katb_ketab',
    categoryLabel: 'زفاف كاب وكتب كتاب',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'شيفون وحرير',
    description:
      'تصميم عصري خاطف للأنظار لكتب الكتاب وحفلات الزفاف العائلية من الكريب الأبيض النقي المزدان بحواف ريش نعام أبيض ناعم على الأكمام والذيل.',
    fabricAndFit:
      'كريب حريري فاخر مع ريش أبيض طبيعي ناعم · ياقة محتشمة وأكمام طويلة · بروفة مجانية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G4,
    gridQuadrant: 'tr',
    faceBlurBox: { leftPct: 45.0, topPct: 9.0, widthPct: 10.2, heightPct: 10.0 },
  },
  {
    id: 'bridal-peplum-mermaid',
    name: 'جوبير البيبلوم الترامبيت',
    subtitle: 'فستان زفاف جوبير أبيض عاجي بقَصّة بيبلوم عند الخصر وتنورة سمكة محتشمة',
    silhouette: 'سمكة / ترامبيت بخصر بيبلوم',
    priceEgp: 5400,
    depositEgp: 2200,
    retailValueEgp: 43000,
    category: 'mermaid_bridal',
    categoryLabel: 'زفاف سمكة وترامبيت',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'جوبير ولؤلؤ',
    description:
      'فستان زفاف محتشم وممشوق من الدانتيل الجوبير العاجي مع كشكشة بيبلوم أنيقة عند الخصر تمنح العروس المحجبة قواماً متناسقاً وذيل ترامبيت راقٍ.',
    fabricAndFit:
      'دانتيل جوبير سميك ومبطن بالكامل · أكمام طويلة محتشمة · مثالي للزفاف والخطوبة البيضاء.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G4,
    gridQuadrant: 'bl',
    faceBlurBox: { leftPct: 44.8, topPct: 9.4, widthPct: 10.0, heightPct: 10.0 },
  },
  {
    id: 'bridal-accordion-tulle',
    name: 'كسرات التول واللؤلؤ',
    subtitle: 'فستان زفاف تول بليسيه أبيض بصدر مطرز باللؤلؤ وأكمام شيفون منتفخة',
    silhouette: 'A-Line تول بليسيه',
    priceEgp: 5100,
    depositEgp: 2000,
    retailValueEgp: 40000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'تل ملكي فاخر',
    description:
      'نعومة استثنائية من التول البليسيه الرفيع الذي يتمايل مع كل خطوة، مع صدرية مرصعة بحبات اللؤلؤ الصغير وأكمام شيفون منتفخة محتشمة.',
    fabricAndFit:
      'تول بليسيه مبطن بالكامل · ياقة عالية وأكمام طويلة · مريح جداً لحفلات الأوبن إير.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    photoBg: '#E8D9CB',
    editorialImage: G4,
    gridQuadrant: 'br',
    faceBlurBox: { leftPct: 44.8, topPct: 9.2, widthPct: 10.0, heightPct: 10.0 },
  },

  // ============== 22–26: SELECTIVELY CANVAS-WHITENED HIJABI STUDIO PORTRAITS ==============
  {
    id: 'bridal-pearl-drape-ballgown',
    name: 'درابيه اللؤلؤ الأميري',
    subtitle: 'فستان زفاف أبيض لؤلؤي مطرز بكثافة مع درابيه خصر وتنورة تول لامعة',
    silhouette: 'سندريلا درابيه مطرز',
    priceEgp: 6300,
    depositEgp: 2600,
    retailValueEgp: 51000,
    category: 'ballgown',
    categoryLabel: 'زفاف سندريلا ومنفوش',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'جوبير ولؤلؤ',
    description:
      'فستان زفاف ملكي للمحجبات مرصّع يدوياً بالخرز واللؤلؤ على كامل الصدر والأكمام مع وشاح درابيه ناعم عند الخصر وتنورة منفوشة فخمة.',
    fabricAndFit:
      'تول لامع مع تطريز يدوي كامل · أكمام طويلة وياقة محتشمة · يشمل الطرحة المتناسقة.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_engagement_champagne_gown_1795741787168.jpg',
    whitenMode: 'champagne',
    faceBlurBox: { leftPct: 44.0, topPct: 10.6, widthPct: 8.8, heightPct: 9.2 },
  },
  {
    id: 'bridal-tiered-pearl-tulle',
    name: 'طبقات اللؤلؤ الساحرة',
    subtitle: 'فستان زفاف تول أبيض بطبقات متدرجة وصدر مرصع باللؤلؤ وأكمام واسعة',
    silhouette: 'تول طبقات بطابع أميري',
    priceEgp: 5500,
    depositEgp: 2200,
    retailValueEgp: 45000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'تل ملكي فاخر',
    description:
      'فستان زفاف عرائسي حالم للمحجبات بصدر مطرز بكثافة بحبات اللؤلؤ الأبيض وأكمام شيفون منتفخة بأساور لؤلؤية مع تنورة تول بطبقات أميرية خفيفة.',
    fabricAndFit:
      'تول ناعم مبطن بالكامل مع تطريز لؤلؤي · ياقة عالية وأكمام طويلة محتشمة · يشمل الطرحة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_engagement_blush_tulle_1795741775758.jpg',
    whitenMode: 'blush',
    faceBlurBox: { leftPct: 49.6, topPct: 11.2, widthPct: 9.2, heightPct: 9.2 },
  },
  {
    id: 'bridal-satin-pearl-bodice',
    name: 'جوبير الساتان اللؤلؤي',
    subtitle: 'فستان زفاف أبيض بصدر جوبير مطرز باللؤلؤ وتنورة ساتان منسدلة بذيل ناعم',
    silhouette: 'A-Line جوبير وساتان',
    priceEgp: 5200,
    depositEgp: 2100,
    retailValueEgp: 41000,
    category: 'lace_royal',
    categoryLabel: 'زفاف دانتيل فرنسي',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'جوبير ولؤلؤ',
    description:
      'تصميم زفاف فاخر يجمع بين الصدر والأكمام المطرزة يدوياً بالدانتيل واللؤلؤ وتنورة ساتان بيضاء منسدلة بذيل خلفي ناعم لإطلالة محجبة راقية.',
    fabricAndFit:
      'جوبير فرنسي وساتان مطفي فاخر · أكمام كاملة محتشمة وخصر مزين بحزام لؤلؤي · بروفة مجانية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/dress_hijab_rose_evening_1795740765875.jpg',
    whitenMode: 'rose',
    faceBlurBox: { leftPct: 45.6, topPct: 9.2, widthPct: 10.2, heightPct: 9.6 },
  },
  {
    id: 'bridal-silk-pleat-waist',
    name: 'حرير القمر الأبيض',
    subtitle: 'فستان زفاف ساتان أبيض بحزام خصر مطوي وأكمام منفوخة محتشمة',
    silhouette: 'ساتان انسيابي بحزام عريض',
    priceEgp: 4400,
    depositEgp: 1800,
    retailValueEgp: 35000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'ساتان دوتشيس',
    description:
      'فستان زفاف محتشم بلمسة عصرية هادئة من الساتان الأبيض اللامع بخصر مطوي يبرز رشاقة القوام وأكمام واسعة محتشمة مع طرحة حريرية متطابقة.',
    fabricAndFit:
      'ساتان حريري ثقيل · بطانة داخلية ناعمة · خفيف ومريح للأفراح العائلية وكتب الكتاب.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_evening_peach_satin_1795741774216.jpg',
    whitenMode: 'peach',
    faceBlurBox: { leftPct: 44.0, topPct: 9.0, widthPct: 9.6, heightPct: 9.6 },
  },
  {
    id: 'bridal-layered-chiffon-pearl',
    name: 'شيفون السحاب الأبيض',
    subtitle: 'فستان زفاف وكتب كتاب شيفون حريري بطبقات ناعمة وأساور لؤلؤية',
    silhouette: 'شيفون بطبقات انسيابية',
    priceEgp: 4300,
    depositEgp: 1750,
    retailValueEgp: 33000,
    category: 'katb_ketab',
    categoryLabel: 'زفاف كاب وكتب كتاب',
    colorName: 'أبيض ناصع',
    colorHex: '#FFFFFF',
    colorGroup: 'pure_white',
    fabric: 'شيفون وحرير',
    description:
      'فستان زفاف وكتب كتاب محتشم من الشيفون الحريري الأبيض النقي بطيات صدر أنيقة وأساور مطرزة باللؤلؤ وتنورة بطبقات متدرجة تنساب برقة.',
    fabricAndFit:
      'شيفون حريري مبطن بالكامل · أكمام طويلة بأساور لؤلؤية · مثالي لكتب الكتاب والزفاف النهاري.',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_evening_lilac_silk_1795741778000.jpg',
    whitenMode: 'lilac',
    faceBlurBox: { leftPct: 44.2, topPct: 12.4, widthPct: 9.2, heightPct: 9.2 },
  },

  // ============== 27–30: COUTURE IVORY & PEARL SPECIAL EDITIONS ==============
  {
    id: 'bridal-ivory-royal-lace',
    name: 'دانتيل العاج الفاخر',
    subtitle: 'إصدار أبيض عاجي خاص من الدانتيل الفرنسي بذيل ملكي وطرحة مطرزة',
    silhouette: 'A-Line دانتيل عاجي ملكي',
    priceEgp: 5750,
    depositEgp: 2300,
    retailValueEgp: 45000,
    category: 'lace_royal',
    categoryLabel: 'زفاف دانتيل فرنسي',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'دانتيل فرنسي',
    description:
      'إصدار خاص باللون الأبيض العاجي الدافئ من الدانتيل الفرنسي الفاخر مع تطريز لؤلؤي ناعم على الأكمام الكاملة وتنورة A-Line فخمة.',
    fabricAndFit:
      'دانتيل فرنسي عاجي مع بطانة حريرية · مثالي للتصوير الداخلي والإضاءة الدافئة · بروفة مجانية.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#EEDCCF',
    editorialImage: '/src/assets/images/hijab_wedding_royal_lace_1795741764839.jpg',
    whitenMode: 'ivory_edition',
    flipX: true,
    faceBlurBox: { leftPct: 43.8, topPct: 8.6, widthPct: 9.8, heightPct: 9.6 },
  },
  {
    id: 'bridal-ivory-satin-train',
    name: 'ساتان القصر العاجي',
    subtitle: 'إصدار عاجي ملكي من ساتان الدوتشيس بذيل عريض وتطريز حواف فاخر',
    silhouette: 'ساتان ملكي بذيل كاتدرائي',
    priceEgp: 6000,
    depositEgp: 2450,
    retailValueEgp: 48000,
    category: 'satin_minimal',
    categoryLabel: 'زفاف ساتان ملكي',
    colorName: 'أبيض عاجي',
    colorHex: '#F7F1E7',
    colorGroup: 'ivory',
    fabric: 'ساتان دوتشيس',
    description:
      'إصدار خاص من ساتان الدوتشيس العاجي اللامع مع تطريز دقيق على حواف الذيل وأكمام كاملة محتشمة وطرحة تل شفافة منسدلة.',
    fabricAndFit:
      'ساتان دوتشيس إيطالي ثقيل · ذيل مطرز يدوياً · يشمل الطرحة وتعديل المقاس المجاني.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#EBDDD1',
    editorialImage: '/src/assets/images/hijab_wedding_satin_minimal_1795741770280.jpg',
    whitenMode: 'ivory_edition',
    flipX: true,
    faceBlurBox: { leftPct: 55.2, topPct: 15.0, widthPct: 8.8, heightPct: 9.2 },
  },
  {
    id: 'bridal-pearl-floral-garden',
    name: 'حديقة اللؤلؤ العرائسية',
    subtitle: 'إصدار لؤلؤي خاص مطرز بورود بارزة وأكمام طويلة لحفلات الأوبن إير',
    silhouette: 'A-Line تول وورود لؤلؤية',
    priceEgp: 5850,
    depositEgp: 2300,
    retailValueEgp: 46000,
    category: 'a_line_tulle',
    categoryLabel: 'زفاف تل وورود',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'تل ملكي فاخر',
    description:
      'إصدار لؤلؤي ساحر مزين بأبليكات الورود البارزة وحبات اللؤلؤ الصغيرة مع ياقة عالية وأكمام طويلة محتشمة وتنورة تول خفيفة.',
    fabricAndFit:
      'تول فرنسي وتطريز ورود ثلاثية الأبعاد · بطانة قطنية مريحة · يشمل الطرحة المطرزة.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: '/src/assets/images/hijab_wedding_floral_tulle_1795741773620.jpg',
    whitenMode: 'ivory_edition',
    flipX: true,
    faceBlurBox: { leftPct: 43.0, topPct: 9.8, widthPct: 9.8, heightPct: 9.5 },
  },
  {
    id: 'bridal-mermaid-lace-cathedral',
    name: 'سمكة اللؤلؤ الكاتدرائية',
    subtitle: 'فستان زفاف دانتيل وجوبير أبيض عاجي بقَصّة متناسقة وذيل مطرز ناعم',
    silhouette: 'سمكة جوبير بذيل طويل',
    priceEgp: 5950,
    depositEgp: 2400,
    retailValueEgp: 47000,
    category: 'mermaid_bridal',
    categoryLabel: 'زفاف سمكة وترامبيت',
    colorName: 'أبيض لؤلؤي',
    colorHex: '#F3ECE5',
    colorGroup: 'pearl_white',
    fabric: 'جوبير ولؤلؤ',
    description:
      'فستان زفاف أنيق للمحجبات بقَصّة ترامبيت ناعمة من الجوبير الأبيض اللؤلؤي مع كشكشة خصر راقية وأكمام طويلة وتطريز متقن.',
    fabricAndFit:
      'جوبير فرنسي مبطن بالكامل · أكمام كاملة محتشمة · مثالي للقاعات وحفلات التصوير.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    photoBg: '#E8D9CB',
    editorialImage: G4,
    gridQuadrant: 'bl',
    whitenMode: 'ivory_edition',
    flipX: true,
    faceBlurBox: { leftPct: 44.8, topPct: 9.4, widthPct: 10.0, heightPct: 10.0 },
  },
];

// First 10 dresses also hang on the boutique rail as modest long-sleeve white gowns on wire hangers!
export const RAIL_DRESSES: DressItem[] = DRESSES.filter((d) => d.railIndex !== undefined);

export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('en-US')} ج.م`;
}

export function computeRentalPrice(basePriceEgp: number, duration: RentalDuration): number {
  const mult = DURATION_MULTIPLIERS[duration].mult;
  return Math.round((basePriceEgp * mult) / 50) * 50;
}

export function getDefaultEventDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().split('T')[0];
}

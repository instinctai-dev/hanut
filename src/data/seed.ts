import type {
  Category, Database, Merchant, Order, OrderItem, Payout, Product, Review, User, Variant,
} from './types'

/* Demo dataset for حانوت (Hanut). Every name, phone and order here is invented so the
   marketplace runs with no accounts, no keys and no network. */

const users: User[] = [
  { id: 'u-shopper', nameAr: 'سلمى منصور', nameEn: 'Salma Mansour', phone: '0100 000 0001', role: 'shopper' },
  { id: 'u-merchant', nameAr: 'نور الشريف', nameEn: 'Nour El-Sherif', phone: '0100 000 0002', role: 'merchant', merchantId: 'm-beit-el-tin' },
  { id: 'u-admin', nameAr: 'إدارة حانوت', nameEn: 'Hanut Admin', phone: '0100 000 0003', role: 'admin' },
  { id: 'u-copper', nameAr: 'سيد النحاس', nameEn: 'Sayed El-Nohas', phone: '0100 000 0004', role: 'merchant', merchantId: 'm-nohas' },
]

const merchants: Merchant[] = [
  {
    id: 'm-beit-el-tin', ownerId: 'u-merchant', slug: 'beit-el-tin',
    nameAr: 'بيت الطين', nameEn: 'Beit El-Tin',
    taglineAr: 'فخار مصري محروق على نار هادية', taglineEn: 'Egyptian stoneware, fired slow',
    aboutAr: 'ورشة صغيرة في الفسطاط بنعمل فيها الفخار بإيدينا من ٢٠١٦. كل قطعة بتتشكّل على الدولاب وبتتحرق مرتين، والألوان من أكاسيد طبيعية.',
    aboutEn: 'A small Fustat workshop throwing stoneware by hand since 2016. Each piece is wheel-thrown, twice fired, glazed with natural oxides.',
    cityAr: 'الفسطاط، القاهرة', cityEn: 'Fustat, Cairo', letter: 'ط', tone: 1,
    status: 'active', commissionRate: 12, rating: 4.8, ratingCount: 214, joinedAt: '2025-03-14',
    shippingFee: 45, freeShippingOver: 1000, shippingDays: '٢–٤ أيام عمل', returnsDays: 14,
  },
  {
    id: 'm-nawl', ownerId: 'u-nawl', slug: 'nawl',
    nameAr: 'نول', nameEn: 'Nawl',
    taglineAr: 'منسوجات يدوية من أخميم', taglineEn: 'Handwoven textiles from Akhmim',
    aboutAr: 'بنشتغل على أنوال خشبية قديمة في أخميم. قطن مصري وصوف طبيعي، وكل متر بيتنسج في يومه.',
    aboutEn: 'Old wooden looms in Akhmim, Egyptian cotton and natural wool. Every metre is woven the day it is ordered.',
    cityAr: 'أخميم، سوهاج', cityEn: 'Akhmim, Sohag', letter: 'ن', tone: 3,
    status: 'active', commissionRate: 10, rating: 4.7, ratingCount: 132, joinedAt: '2025-06-02',
    shippingFee: 55, freeShippingOver: 1500, shippingDays: '٣–٥ أيام عمل', returnsDays: 14,
  },
  {
    id: 'm-layla', ownerId: 'u-layla', slug: 'abayat-layla',
    nameAr: 'عبايات ليلى', nameEn: 'Abayat Layla',
    taglineAr: 'قصّات واسعة وأقمشة تتنفّس', taglineEn: 'Generous cuts, breathable cloth',
    aboutAr: 'بنصمم عبايات وأزياء محتشمة في الإسكندرية، بمقاسات من S لـ XXL وخياطة على المقاس من غير زيادة سعر.',
    aboutEn: 'Modest abayas and layers cut and sewn in Alexandria, S to XXL, made-to-measure at no extra cost.',
    cityAr: 'سموحة، الإسكندرية', cityEn: 'Smouha, Alexandria', letter: 'ل', tone: 4,
    status: 'active', commissionRate: 14, rating: 4.6, ratingCount: 389, joinedAt: '2024-11-20',
    shippingFee: 40, freeShippingOver: 900, shippingDays: '٢–٥ أيام عمل', returnsDays: 7,
  },
  {
    id: 'm-dar-oud', ownerId: 'u-oud', slug: 'dar-el-oud',
    nameAr: 'دار العود', nameEn: 'Dar El-Oud',
    taglineAr: 'عود وبخور بتراكيب قديمة', taglineEn: 'Oud and bakhoor, old recipes',
    aboutAr: 'بنستورد العود الخام وبنخلطه في وسط البلد. التركيبات مكتوبة عندنا من السبعينات، ومفيش أي إضافات صناعية.',
    aboutEn: 'Raw oud sourced and blended downtown. The recipes date to the seventies, with nothing synthetic added.',
    cityAr: 'وسط البلد، القاهرة', cityEn: 'Downtown, Cairo', letter: 'ع', tone: 5,
    status: 'active', commissionRate: 15, rating: 4.9, ratingCount: 521, joinedAt: '2024-08-08',
    shippingFee: 35, freeShippingOver: 800, shippingDays: '١–٣ أيام عمل', returnsDays: 7,
  },
  {
    id: 'm-siwa', ownerId: 'u-siwa', slug: 'siwa-dates',
    nameAr: 'تمور سيوة', nameEn: 'Siwa Dates',
    taglineAr: 'من النخلة للبيت في أسبوع', taglineEn: 'Palm to doorstep in a week',
    aboutAr: 'مزارع صغيرة في سيوة، بنعبّي التمر بعد الحصاد على طول من غير سكر ولا مواد حافظة.',
    aboutEn: 'Smallholdings in Siwa. Packed right after harvest, with no sugar and no preservatives.',
    cityAr: 'سيوة، مطروح', cityEn: 'Siwa, Matrouh', letter: 'س', tone: 2,
    status: 'active', commissionRate: 8, rating: 4.8, ratingCount: 263, joinedAt: '2025-01-19',
    shippingFee: 50, freeShippingOver: 600, shippingDays: '٢–٤ أيام عمل', returnsDays: 7,
  },
  {
    id: 'm-nile-audio', ownerId: 'u-nile', slug: 'nile-audio',
    nameAr: 'صوتيات النيل', nameEn: 'Nile Audio',
    taglineAr: 'صوت نضيف بضمان محلي', taglineEn: 'Clean sound, local warranty',
    aboutAr: 'بنختار سماعات ومكبرات وبنختبرها بنفسنا قبل ما تنزل المتجر، والضمان سنة كاملة من عندنا في الجيزة.',
    aboutEn: 'Every speaker and headphone tested by hand. One-year warranty honoured from Giza.',
    cityAr: 'المهندسين، الجيزة', cityEn: 'Mohandessin, Giza', letter: 'ص', tone: 0,
    status: 'active', commissionRate: 12, rating: 4.4, ratingCount: 97, joinedAt: '2025-09-11',
    shippingFee: 45, freeShippingOver: 1200, shippingDays: '١–٢ أيام عمل', returnsDays: 14,
  },
  {
    id: 'm-nohas', ownerId: 'u-copper', slug: 'el-nohas-workshop',
    nameAr: 'ورشة النحاس', nameEn: 'El-Nohas Workshop',
    taglineAr: 'نحاس مطروق من الجمالية', taglineEn: 'Hammered copper from Gamaliya',
    aboutAr: 'ورشة نحاس قديمة في الجمالية، بنعمل صواني وأباريق بإيد واحدة وبنحاول نفتح الدكان على حانوت.',
    aboutEn: 'An old copper workshop in Gamaliya, hand-hammered trays and pitchers, applying to open on Hanut.',
    cityAr: 'الجمالية، القاهرة', cityEn: 'Gamaliya, Cairo', letter: 'ح', tone: 4,
    status: 'pending', commissionRate: 12, rating: 0, ratingCount: 0, joinedAt: '2026-12-09',
    shippingFee: 50, freeShippingOver: 1000, shippingDays: '٣–٦ أيام عمل', returnsDays: 7,
  },
]

const categories: Category[] = [
  { id: 'c-ceramics', slug: 'ceramics', nameAr: 'خزف وفخار', nameEn: 'Ceramics', motif: 'bowl' },
  { id: 'c-textiles', slug: 'textiles', nameAr: 'منسوجات', nameEn: 'Textiles', motif: 'textile' },
  { id: 'c-fashion', slug: 'fashion', nameAr: 'عبايات وأزياء', nameEn: 'Fashion', motif: 'abaya' },
  { id: 'c-fragrance', slug: 'fragrance', nameAr: 'عطور وبخور', nameEn: 'Fragrance', motif: 'bottle' },
  { id: 'c-food', slug: 'food', nameAr: 'تمور ومأكولات', nameEn: 'Pantry', motif: 'dates' },
  { id: 'c-audio', slug: 'audio', nameAr: 'صوتيات', nameEn: 'Audio', motif: 'headphone' },
]

type P = [id: string, merchantId: string, categoryId: string, slug: string, titleAr: string, titleEn: string,
  price: number, compareAt: number | null, motif: Product['motif'], tone: number,
  descAr: string, descEn: string, variants: Array<[string, string, string, number, number]>]

const P: P[] = [
  ['p-kubaya', 'm-beit-el-tin', 'c-ceramics', 'fakhkhar-cups', 'طقم ٦ أكواب فخار مزجّج', 'Set of 6 glazed stoneware cups',
    480, 560, 'bowl', 1,
    'ستة أكواب فخار محروق على ١٢٤٠ درجة، طلاء رمادي من برّا وبيج من جوّا. تتحمّل غسالة الأطباق والميكروويف.',
    'Six cups fired at 1240°C, slate glaze outside, sand inside. Dishwasher and microwave safe.',
    [['طقم ٦ — رمادي', 'Set of 6 — Slate', 'BT-CUP-6-SL', 480, 18], ['طقم ٤ — رمادي', 'Set of 4 — Slate', 'BT-CUP-4-SL', 340, 9]]],
  ['p-vase', 'm-beit-el-tin', 'c-ceramics', 'hand-thrown-vase', 'إناء زهور مشكّل على الدولاب', 'Wheel-thrown flower vase',
    350, null, 'vase', 1,
    'إناء ٢٤ سم، كل واحدة بتطلع بفارق بسيط لأنها مشكّلة بإيد. مناسب للورد الطويل والفروع الجافة.',
    'A 24 cm vase, each slightly different because it is thrown by hand. Good for tall stems and dry branches.',
    [['طين محروق', 'Raw clay', 'BT-VAS-CL', 350, 12], ['زجاج أخضر', 'Green glaze', 'BT-VAS-GR', 390, 6]]],
  ['p-plates', 'm-beit-el-tin', 'c-ceramics', 'serving-plates', 'أطباق تقديم حجرية — ٣ مقاسات', 'Stoneware serving plates — 3 sizes',
    620, 700, 'plate', 1,
    'تلات أطباق ٢٠ و٢٦ و٣٢ سم، سطح مطفي ضد الخدش، وبتستحمل الفرن على ٢٢٠ درجة.',
    'Three plates at 20, 26 and 32 cm. Matte, scratch-resistant, oven safe to 220°C.',
    [['طقم ٣ — بيج', 'Set of 3 — Sand', 'BT-PLT-3-SD', 620, 7], ['طقم ٣ — زيتي', 'Set of 3 — Olive', 'BT-PLT-3-OL', 650, 4]]],
  ['p-mini-vases', 'm-beit-el-tin', 'c-ceramics', 'mini-vases', 'مزهريات صغيرة — طقم ٢', 'Mini bud vases — pair',
    240, null, 'vase', 3,
    'اتنين مزهريات ١٢ سم للأزهار الصغيرة على الترابيزة أو المكتب.',
    'Two 12 cm bud vases for small stems on a desk or side table.',
    [['طقم ٢ — أخضر', 'Pair — Sage', 'BT-MINV-SG', 240, 21]]],

  ['p-blanket', 'm-nawl', 'c-textiles', 'woven-blanket', 'بطانية قطن منسوجة يدويًا', 'Handwoven cotton blanket',
    1450, 1650, 'textile', 2,
    'قطن مصري ١٠٠٪ على نول خشبي، ٢×٢.٤ متر، وزن متوسط ينفع طول السنة. غسيل على ٣٠ درجة.',
    '100% Egyptian cotton on a wooden loom, 2 × 2.4 m, mid weight for all year. Wash at 30°C.',
    [['٢×٢.٤ م — كريمي', '2 × 2.4 m — Cream', 'NW-BLK-CR', 1450, 8], ['٢×٢.٤ م — أوكر', '2 × 2.4 m — Ochre', 'NW-BLK-OC', 1450, 5]]],
  ['p-rug', 'm-nawl', 'c-textiles', 'akhmim-rug', 'سجادة أخميم صوف — ٢×٣', 'Akhmim wool rug — 2 × 3 m',
    2800, 3200, 'rug', 3,
    'صوف طبيعي مصبوغ بالنبات، ٢×٣ متر، سمك ١٢ مم. بتنضف بالمكنسة وبس.',
    'Plant-dyed natural wool, 2 × 3 m, 12 mm pile. Vacuum only.',
    [['٢×٣ م — طوبي', '2 × 3 m — Terracotta', 'NW-RUG-TC', 2800, 3], ['٢×٣ م — رمادي', '2 × 3 m — Ash', 'NW-RUG-AS', 2800, 2]]],
  ['p-towels', 'm-nawl', 'c-textiles', 'cotton-towels', 'مناشف قطن — طقم ٤', 'Cotton towels — set of 4',
    540, null, 'textile', 1,
    'أربع مناشف ٥٠×٩٠ سم بوزن ٦٠٠ جرام للمتر، ناعمة من أول غسلة.',
    'Four 50 × 90 cm towels at 600 gsm, soft from the first wash.',
    [['طقم ٤ — رملي', 'Set of 4 — Sand', 'NW-TWL-4-SD', 540, 14]]],
  ['p-cushion', 'm-nawl', 'c-textiles', 'linen-cushion', 'وسادة كتان مطرّزة', 'Embroidered linen cushion',
    320, null, 'cushion', 3,
    'غطاء كتان ٤٥×٤٥ سم بتطريز يدوي وسحّاب مخفي. الحشوة مشمولة.',
    '45 × 45 cm linen cover, hand-embroidered, hidden zip. Insert included.',
    [['زيتي', 'Olive', 'NW-CSH-OL', 320, 11], ['أوكر', 'Ochre', 'NW-CSH-OC', 320, 7]]],

  ['p-abaya-linen', 'm-layla', 'c-fashion', 'linen-abaya', 'عباية كتان مطرّزة', 'Embroidered linen abaya',
    1250, 1450, 'abaya', 0,
    'كتان مخلوط خفيف بقصّة واسعة، تطريز على الأكمام وجيوب داخلية. من S لـ XXL بنفس السعر.',
    'Light linen blend in a wide cut, sleeve embroidery, inside pockets. S to XXL, same price.',
    [['S — أسود', 'S — Black', 'LY-ABY-S-BK', 1250, 6], ['M — أسود', 'M — Black', 'LY-ABY-M-BK', 1250, 9], ['L — أسود', 'L — Black', 'LY-ABY-L-BK', 1250, 5], ['XL — أسود', 'XL — Black', 'LY-ABY-XL-BK', 1250, 3]]],
  ['p-abaya-summer', 'm-layla', 'c-fashion', 'summer-abaya', 'عباية صيفية — بيج', 'Summer abaya — beige',
    980, null, 'abaya', 2,
    'فيسكوز بيتنفّس بطول ١٤٠ سم، مناسبة للصيف والشغل.',
    'Breathable viscose, 140 cm long. Built for summer and the office.',
    [['M — بيج', 'M — Beige', 'LY-SUM-M-BG', 980, 8], ['L — بيج', 'L — Beige', 'LY-SUM-L-BG', 980, 7]]],
  ['p-scarf', 'm-layla', 'c-fashion', 'chiffon-scarf', 'طرحة شيفون مطرّزة', 'Embroidered chiffon scarf',
    320, 380, 'scarf', 4,
    'شيفون ١٨٠×٧٠ سم بحواف مطرّزة، تلات ألوان.',
    '180 × 70 cm chiffon with embroidered edges, three colours.',
    [['أسود', 'Black', 'LY-SCF-BK', 320, 15], ['أوف وايت', 'Off-white', 'LY-SCF-OW', 320, 12], ['زيتي', 'Olive', 'LY-SCF-OL', 320, 9]]],
  ['p-cardigan', 'm-layla', 'c-fashion', 'knit-cardigan', 'كارديجان طويل محبوك', 'Long knit cardigan',
    1100, null, 'abaya', 5,
    'تريكو قطن طويل بيغطي لتحت الركبة، جيوب على الجنب، ينفع فوق أي حاجة.',
    'Long cotton knit that falls below the knee, side pockets, layers over anything.',
    [['M — رمادي', 'M — Grey', 'LY-CRD-M-GY', 1100, 4], ['L — رمادي', 'L — Grey', 'LY-CRD-L-GY', 1100, 4]]],

  ['p-oud-royal', 'm-dar-oud', 'c-fragrance', 'royal-oud', 'عود كمبودي ملكي — ٦ مل', 'Royal Cambodian oud — 6 ml',
    2400, null, 'bottle', 5,
    'دهن عود خام من كمبوديا، تقطير أول، ٦ مل في زجاجة بلورية. رشّة واحدة بتقعد اليوم كله.',
    'Raw Cambodian oud, first distillation, 6 ml in a crystal bottle. One swipe lasts the day.',
    [['٦ مل', '6 ml', 'DO-OUD-6', 2400, 5], ['٣ مل', '3 ml', 'DO-OUD-3', 1350, 8]]],
  ['p-bakhoor', 'm-dar-oud', 'c-fragrance', 'bakhoor-maamoul', 'بخور عود معمول — ٥٠ جم', 'Bakhoor maamoul — 50 g',
    380, 430, 'incense', 4,
    'خلطة عود معمول بالورد والعنبر، ٥٠ جرام في علبة خشب. بتدوم ساعة في الغرفة.',
    'Oud blended with rose and amber, 50 g in a wooden box. An hour of scent per burn.',
    [['٥٠ جم', '50 g', 'DO-BKH-50', 380, 20]]],
  ['p-musk', 'm-dar-oud', 'c-fragrance', 'white-musk', 'مسك أبيض مركّز — ١٢ مل', 'White musk concentrate — 12 ml',
    260, null, 'bottle', 0,
    'مسك أبيض ناعم من غير كحول، ١٢ مل، مناسب للاستخدام اليومي.',
    'Soft alcohol-free white musk, 12 ml, for everyday wear.',
    [['١٢ مل', '12 ml', 'DO-MSK-12', 260, 24]]],
  ['p-jawi', 'm-dar-oud', 'c-fragrance', 'jawi-bakhoor', 'بخور جاوي فاخر — ١٠٠ جم', 'Jawi bakhoor — 100 g',
    210, null, 'incense', 4,
    'بخور جاوي مقطّع يدوي، ١٠٠ جرام، رائحة خشبية دافية.',
    'Hand-cut Jawi bakhoor, 100 g, warm and woody.',
    [['١٠٠ جم', '100 g', 'DO-JAW-100', 210, 30]]],

  ['p-dates-premium', 'm-siwa', 'c-food', 'siwa-dates', 'تمر سيوة فاخر — كيلو', 'Premium Siwa dates — 1 kg',
    320, null, 'dates', 2,
    'تمر سيوة طري معبأ بعد الحصاد مباشرة، كيلو في كيس ورقي، من غير سكر مضاف.',
    'Soft Siwa dates packed straight after harvest, 1 kg in a paper bag. No added sugar.',
    [['كيلو', '1 kg', 'SW-DAT-1K', 320, 40], ['٢ كيلو', '2 kg', 'SW-DAT-2K', 590, 22]]],
  ['p-medjool', 'm-siwa', 'c-food', 'medjool-box', 'تمر مجدول معبّأ — ٥٠٠ جم', 'Medjool dates — 500 g box',
    180, 210, 'dates', 4,
    'مجدول كبير الحجم في علبة كرتون، ٥٠٠ جرام، مناسب للهدايا.',
    'Large Medjool dates in a gift box, 500 g.',
    [['٥٠٠ جم', '500 g', 'SW-MDJ-500', 180, 35]]],
  ['p-date-almond', 'm-siwa', 'c-food', 'date-almond-paste', 'عجينة تمر باللوز — ٤٠٠ جم', 'Date and almond paste — 400 g',
    240, null, 'jar', 2,
    'عجينة تمر سيوة باللوز المحمّص، ٤٠٠ جرام، على الفطار أو مع الجبنة.',
    'Siwa date paste with roasted almond, 400 g. Breakfast, or with cheese.',
    [['٤٠٠ جم', '400 g', 'SW-PST-400', 240, 16]]],
  ['p-dibs', 'm-siwa', 'c-food', 'date-syrup', 'دبس تمر سيوة — ٧٥٠ مل', 'Siwa date syrup — 750 ml',
    190, null, 'jar', 5,
    'دبس تمر طبيعي من غير إضافات، ٧٥٠ مل، بديل للسكر في الحلويات.',
    'Pure date syrup, 750 ml, a sugar substitute in baking.',
    [['٧٥٠ مل', '750 ml', 'SW-DBS-750', 190, 28]]],

  ['p-anc', 'm-nile-audio', 'c-audio', 'anc-headphones', 'سماعة لاسلكية بعزل ضوضاء', 'Wireless ANC headphones',
    1890, 2200, 'headphone', 0,
    'عزل ضوضاء نشط، بطارية ٤٠ ساعة، بلوتوث ٥.٣، وميكروفونين للمكالمات. ضمان سنة.',
    'Active noise cancelling, 40-hour battery, Bluetooth 5.3, dual mics. One-year warranty.',
    [['أسود', 'Black', 'NA-ANC-BK', 1890, 9], ['أبيض عاجي', 'Ivory', 'NA-ANC-IV', 1890, 4]]],
  ['p-speaker', 'm-nile-audio', 'c-audio', 'portable-speaker', 'مكبّر صوت محمول مقاوم للماء', 'Portable waterproof speaker',
    1250, null, 'speaker', 1,
    'مقاوم للماء IPX7، ٢٠ واط، ١٦ ساعة تشغيل، وشاحن USB-C.',
    'IPX7 waterproof, 20 W, 16 hours of play, USB-C charging.',
    [['أسود', 'Black', 'NA-SPK-BK', 1250, 11], ['أزرق', 'Blue', 'NA-SPK-BL', 1250, 6]]],
  ['p-charger', 'm-nile-audio', 'c-audio', 'gan-charger', 'شاحن GaN ٦٥ واط', '65 W GaN charger',
    790, 890, 'charger', 3,
    'شاحن صغير بمنفذين USB-C ومنفذ USB-A، بيشحن لابتوب وموبايل مع بعض.',
    'Compact dual USB-C plus USB-A charger that tops up a laptop and a phone together.',
    [['٦٥ واط — أسود', '65 W — Black', 'NA-GAN-65', 790, 13]]],
  ['p-cable', 'm-nile-audio', 'c-audio', 'usbc-cable', 'كابل USB-C مضفّر — ٢ متر', 'Braided USB-C cable — 2 m',
    180, null, 'cable', 0,
    'كابل مضفّر بيدعم ١٠٠ واط ونقل بيانات ٤٨٠ ميجابت.',
    'Braided cable rated for 100 W and 480 Mbps data.',
    [['٢ متر', '2 m', 'NA-CBL-2M', 180, 40]]],
]

const products: Product[] = []
const variants: Variant[] = []

P.forEach((row, i) => {
  const [id, merchantId, categoryId, slug, titleAr, titleEn, price, compareAt, motif, tone, descAr, descEn, vs] = row
  products.push({
    id, merchantId, categoryId, slug, titleAr, titleEn, descAr, descEn, price, compareAt,
    status: 'active', motif, tone,
    rating: [4.9, 4.7, 4.8, 4.6, 4.5, 4.9, 4.4, 4.8][i % 8],
    ratingCount: 12 + ((i * 37) % 180),
    createdAt: `2026-${String(2 + (i % 9)).padStart(2, '0')}-${String(3 + (i % 25)).padStart(2, '0')}`,
  })
  vs.forEach((v, j) => {
    const [labelAr, labelEn, sku, vprice, stock] = v
    variants.push({ id: `${id}-v${j + 1}`, productId: id, labelAr, labelEn, sku, price: vprice, stock })
  })
})

/* ------------------------------ orders, payouts ---------------------------- */

function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = mulberry32(20261211)
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)]

const customers: Array<[string, string, string]> = [
  ['سلمى منصور', 'Salma Mansour', 'القاهرة'], ['أحمد فتحي', 'Ahmed Fathy', 'الجيزة'],
  ['مريم حسن', 'Mariam Hassan', 'الإسكندرية'], ['عمر خالد', 'Omar Khaled', 'المنصورة'],
  ['ياسمين سامي', 'Yasmin Samy', 'طنطا'], ['هالة عبد العزيز', 'Hala Abdelaziz', 'القاهرة'],
  ['طارق الشاذلي', 'Tarek El-Shazly', 'بورسعيد'], ['ندى رفعت', 'Nada Refaat', 'أسيوط'],
  ['كريم عبد الله', 'Karim Abdallah', 'الأقصر'], ['منّة الله صبري', 'Mennatallah Sabry', 'المنصورة'],
  ['شريف ماجد', 'Sherif Maged', 'القاهرة'], ['دينا فؤاد', 'Dina Fouad', 'الجيزة'],
]
const streets = ['١٢ شارع الجيش', '٤٥ شارع سعد زغلول', '٨ عمارات العبور', '٢١ شارع الهرم', '٧ شارع النصر']
const BASE = new Date('2026-12-11T20:00:00+02:00').getTime()
const DAY = 86400000
const activeMerchants = merchants.filter(m => m.status === 'active')
const orders: Order[] = []

for (let i = 0; i < 54; i++) {
  const age = Math.floor(rnd() * 30)
  const created = new Date(BASE - age * DAY - Math.floor(rnd() * 18) * 3600000)
  const [customerName, , city] = pick(customers)
  const chosen = activeMerchants.filter(() => rnd() > 0.42).slice(0, 3)
  const picked = chosen.length ? chosen : [pick(activeMerchants)]
  const orderId = `o-${1001 + i}`
  const items: OrderItem[] = []
  picked.forEach((m, idx) => {
    const pool = variants.filter(v => products.find(p => p.id === v.productId)!.merchantId === m.id)
    const v = pick(pool)
    const product = products.find(p => p.id === v.productId)!
    const qty = rnd() > 0.8 ? 2 : 1
    const lineTotal = v.price * qty
    items.push({
      id: `${orderId}-${idx + 1}`, orderId, merchantId: m.id, productId: product.id, variantId: v.id,
      titleAr: product.titleAr, titleEn: product.titleEn, variantAr: v.labelAr, variantEn: v.labelEn,
      unitPrice: v.price, qty, lineTotal, commissionRate: m.commissionRate,
      commissionAmount: Math.round(lineTotal * m.commissionRate) / 100, payoutStatus: age > 14 ? 'paid' : 'pending',
    })
  })
  const subtotal = items.reduce((s, it) => s + it.lineTotal, 0)
  const shippingTotal = items.reduce((s, it) => {
    const m = merchants.find(x => x.id === it.merchantId)!
    return s + (it.lineTotal >= m.freeShippingOver ? 0 : m.shippingFee)
  }, 0)
  let status: Order['status']
  if (rnd() < 0.06) status = 'cancelled'
  else if (age > 12) status = 'delivered'
  else if (age > 8) status = rnd() > 0.3 ? 'delivered' : 'shipped'
  else if (age > 4) status = rnd() > 0.45 ? 'shipped' : 'confirmed'
  else if (age > 1) status = rnd() > 0.5 ? 'confirmed' : 'pending'
  else status = 'pending'
  const paymentMethod = pick<Order['paymentMethod']>(['card', 'card', 'wallet', 'cod'])
  orders.push({
    id: orderId, number: `HN-${1001 + i}`, customerName, phone: `010${String(10000000 + Math.floor(rnd() * 89999999))}`,
    city, address: pick(streets), notes: '', createdAt: created.toISOString(), status,
    paymentMethod, paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    shippingTotal, subtotal, total: subtotal + shippingTotal, items,
  })
}
orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

const monthAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
const payouts: Payout[] = []
activeMerchants.forEach((m, mi) => {
  const delivered = orders.filter(o => o.status === 'delivered').flatMap(o => o.items.filter(it => it.merchantId === m.id))
  const gross = delivered.reduce((s, it) => s + it.lineTotal, 0)
  const commission = delivered.reduce((s, it) => s + it.commissionAmount, 0)
  payouts.push({
    id: `po-${mi}-1`, merchantId: m.id, periodAr: '١ – ١٥ نوفمبر', periodEn: '1–15 Nov',
    gross: Math.round(gross * 0.52), commission: Math.round(commission * 0.52), net: Math.round((gross - commission) * 0.52),
    status: 'paid', requestedAt: '2026-11-16T10:00:00+02:00', paidAt: '2026-11-18T12:00:00+02:00',
  })
  payouts.push({
    id: `po-${mi}-2`, merchantId: m.id, periodAr: '١٦ – ٣٠ نوفمبر', periodEn: '16–30 Nov',
    gross: Math.round(gross * 0.48), commission: Math.round(commission * 0.48), net: Math.round((gross - commission) * 0.48),
    status: mi % 2 === 0 ? 'processing' : 'paid',
    requestedAt: '2026-12-01T09:30:00+02:00', paidAt: mi % 2 === 0 ? null : '2026-12-03T11:00:00+02:00',
  })
})

const reviewBodies: Array<[string, string]> = [
  ['الجودة أحسن من الصور، والتغليف كان محترم جدًا.', 'Better than the photos, and the packaging was careful.'],
  ['وصل قبل الميعاد بيومين. هطلب تاني أكيد.', 'Arrived two days early. I will order again.'],
  ['حلو بس اللون أغمق شوية من الصورة.', 'Lovely, though the colour is a shade darker than the photo.'],
  ['التاجر رد على سؤالي في نفس اليوم.', 'The merchant answered my question the same day.'],
  ['السعر مناسب جدًا بالنسبة للجودة.', 'Very fair price for the quality.'],
  ['اشتريته هدية واتعجب بيها جدًا.', 'Bought it as a gift and it went down very well.'],
]
const reviews: Review[] = products.flatMap((p, i) => {
  const n = 2 + (i % 2)
  return Array.from({ length: n }, (_, j) => {
    const [bodyAr, bodyEn] = reviewBodies[(i + j) % reviewBodies.length]
    return {
      id: `r-${p.id}-${j}`, productId: p.id, merchantId: p.merchantId,
      author: ['سلمى م.', 'أحمد ف.', 'مريم ح.', 'عمر خ.'][(i + j) % 4],
      rating: [5, 4, 5, 4, 5, 3][(i + j) % 6], bodyAr, bodyEn,
      createdAt: `2026-${String(9 + (j % 3)).padStart(2, '0')}-${String(5 + ((i * 3 + j) % 22)).padStart(2, '0')}`,
    }
  })
})

export const seedDatabase: Database = {
  version: 1, users, merchants, categories, products, variants, orders, payouts, reviews,
  cart: [], sessionUserId: null,
}

export { users, merchants, categories, products, variants, orders, payouts, reviews, monthAr }

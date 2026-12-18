export const CATEGORIES = [
  { id: 'all', name: 'الكل' },
  { id: 'bags', name: 'شنط' },
  { id: 'clothing', name: 'ملابس' }
];

export const COLORS = [
  { id: 'sand', name: 'رملي', hex: '#E3DACA', family: 'cream' },
  { id: 'ivory', name: 'عاجي', hex: '#EFE9DF', family: 'cream' },
  { id: 'beige', name: 'بيج', hex: '#D8CBB4', family: 'cream' },
  { id: 'brown', name: 'بني غامق', hex: '#4A2E22', family: 'brown' },
  { id: 'caramel', name: 'كراميل', hex: '#A9743F', family: 'brown' },
  { id: 'black', name: 'أسود', hex: '#1E1C1A', family: 'black' },
  { id: 'charcoal', name: 'فحم', hex: '#2B2723', family: 'black' }
];

const img = (n) => ({ t: 'img', src: `assets/img/${n}.jpg` });

export const PRODUCTS = [
  {
    id: 'bag-shoulder',
    name: 'شنطة كتف جلد طبيعي',
    kind: 'شنط',
    cat: 'bags',
    type: 'bag',
    price: 2400,
    compare: 3000,
    rating: 4.9,
    reviews: 34,
    badge: 'دفعة 03',
    blurb: 'جلد طبيعي مدبوغ نباتي، قفل مغناطيسي، وحزام كتف قابل للتعديل.',
    desc: 'شنطة كتف من الجلد الطبيعي المدبوغ نباتي، بقفل مغناطيسي تحت الفلاب وجيب داخلي بسحاب. الحزام بيتعدل من 65 لـ 125 سم، والجلد بيغمق لونه شوية مع الاستخدام.',
    details: ['جلد طبيعي مدبوغ نباتي', 'بطانة قطن', 'جيب داخلي بسحاب', 'مخيطة في مصر'],
    material: 'جلد طبيعي',
    dimensions: '28 × 22 × 9 سم',
    colors: [
      { id: 'brown', name: 'بني', hex: '#6B4326', family: 'brown',
        media: [img('bag-shoulder-1'), img('bag-shoulder-2'), { t: 'vid', src: 'assets/video/bag-shoulder.mp4' }] }
    ],
    sizes: [{ label: 'مقاس واحد', qty: 6 }]
  },
  {
    id: 'bag-tote',
    name: 'توت كانفاس',
    kind: 'شنط',
    cat: 'bags',
    type: 'bag',
    price: 850,
    compare: 0,
    rating: 4.7,
    reviews: 21,
    badge: '',
    blurb: 'كانفاس 16 أونصة، بتشيل لابتوب 15 بوصة، وجيب داخلي.',
    desc: 'توت من الكانفاس التقيل، بيتشال على الكتف أو في الإيد، وفيه جيب داخلي للموبايل والمفاتيح. كل قطعة بتتغسل قبل الخياطة فمش بتقلّب على الهدوم.',
    details: ['كانفاس 16 أونصة', 'بتشيل لابتوب 15 بوصة', 'جيب داخلي', 'غسيل بارد'],
    material: 'كانفاس قطن',
    dimensions: '38 × 40 × 12 سم',
    colors: [
      { id: 'beige', name: 'بيج', hex: '#D8CBB4', family: 'cream',
        media: [img('tote-canvas-1')] }
    ],
    sizes: [{ label: 'مقاس واحد', qty: 12 }]
  },
  {
    id: 'bag-black',
    name: 'توت جلد أسود',
    kind: 'شنط',
    cat: 'bags',
    type: 'bag',
    price: 2100,
    compare: 0,
    rating: 4.8,
    reviews: 12,
    badge: 'جديد',
    blurb: 'جلد ناعم بقفل أمامي وحزام كتف طويل.',
    desc: 'توت من الجلد الناعم بقفل أمامي وحزام كتف طويل بيتشال كمان على الإيد. المساحة الداخلية واسعة من غير جيوب كتير، وده اللي بيخليها خفيفة على الكتف.',
    details: ['جلد ناعم', 'قفل أمامي', 'حزام كتف طويل', 'بطانة قطن'],
    material: 'جلد طبيعي',
    dimensions: '34 × 30 × 10 سم',
    colors: [
      { id: 'black', name: 'أسود', hex: '#1E1C1A', family: 'black', media: [img('tote-black-1')] }
    ],
    sizes: [{ label: 'مقاس واحد', qty: 3 }]
  },
  {
    id: 'overshirt',
    name: 'أوفرشيرت قطن تقيل',
    kind: 'ملابس',
    cat: 'clothing',
    type: 'garment',
    price: 1440,
    compare: 1800,
    rating: 4.8,
    reviews: 27,
    badge: 'دفعة 03',
    blurb: 'قطن مغسول 320 جرام، قصّة واسعة، وجيوب صدر بزرار.',
    desc: 'أوفرشيرت من قطن تقيل بوزن 320 جرام، قصّة واسعة وأكتاف مسدلة، بجيوب صدر بزرار وقفلة أمامية كاملة.',
    details: ['قطن 100٪ مغسول قبل الخياطة', 'مخيط في مصر بكميات صغيرة', 'غسيل بارد، ومش محتاج كي'],
    fit: 'الموديل طوله 185 سم ولبس مقاس M. بين مقاسين؟ خد الأصغر لو عايز القصّة تفضل مظبوطة، والأكبر لو بتحب الواسع.',
    material: 'قطن 100٪',
    dimensions: '',
    colors: [
      { id: 'sand', name: 'رمل', hex: '#E3DACA', family: 'cream',
        media: [img('overshirt-sand-1'), img('overshirt-sand-2'), img('overshirt-sand-3'), img('overshirt-sand-4'), img('overshirt-sand-5'), { t: 'vid', src: 'assets/video/overshirt-sand.mp4' }] },
      { id: 'ivory', name: 'عاجي', hex: '#EDE6DA', family: 'cream',
        media: [img('overshirt-ivory-1'), img('overshirt-ivory-2')] }
    ],
    sizes: [{ label: 'S', qty: 6 }, { label: 'M', qty: 3 }, { label: 'L', qty: 0 }, { label: 'XL', qty: 5 }, { label: 'XXL', qty: 2 }]
  },
  {
    id: 'tee',
    name: 'تيشيرت قطن تقيل',
    kind: 'ملابس',
    cat: 'clothing',
    type: 'garment',
    price: 690,
    compare: 0,
    rating: 4.6,
    reviews: 58,
    badge: 'الأكثر مبيعاً',
    blurb: 'قطن 240 جرام، أكتاف مسدلة، ومقاسات من S لـ XXL.',
    desc: 'تيشيرت من قطن 240 جرام بقصّة واسعة وأكتاف مسدلة وحياكة مزدوجة عند الرقبة، عشان ما يتمطش مع الغسيل.',
    details: ['قطن 240 جرام', 'أكتاف مسدلة', 'حياطة مزدوجة عند الرقبة', 'غسيل بارد'],
    fit: 'الموديل طوله 180 سم ولبس مقاس M. القصّة واسعة، لو بتحب المظبوط خد مقاس أصغر.',
    material: 'قطن 100٪',
    dimensions: '',
    colors: [
      { id: 'beige', name: 'بيج', hex: '#D8CBB4', family: 'cream',
        media: [img('tee-beige-1'), img('tee-beige-2'), img('tee-beige-3'), img('tee-beige-4')] }
    ],
    sizes: [{ label: 'S', qty: 8 }, { label: 'M', qty: 10 }, { label: 'L', qty: 6 }, { label: 'XL', qty: 4 }, { label: 'XXL', qty: 0 }]
  },
  {
    id: 'puffer',
    name: 'جاكيت مبطن',
    kind: 'ملابس',
    cat: 'clothing',
    type: 'garment',
    price: 2200,
    compare: 0,
    rating: 4.9,
    reviews: 19,
    badge: 'جديد',
    blurb: 'مبطن بحشوة صناعية، يدفّي من غير تقل، ويتلفّ صغير.',
    desc: 'جاكيت مبطن بحشوة صناعية خفيفة، بياخد حرارة الجسم وبيفضل دافي في الشتاء، وممكن يتلفّ في شنطة.',
    details: ['حشوة صناعية خفيفة', 'جيبين أماميين', 'سحاب كامل', 'قصّة مستقيمة'],
    fit: 'الموديل طوله 183 سم ولبس مقاس M.',
    material: 'بوليستر معاد تدويره',
    dimensions: '',
    colors: [
      { id: 'ivory', name: 'عاجي', hex: '#EFE9DF', family: 'cream',
        media: [img('puffer-ivory-1'), img('puffer-ivory-2'), img('puffer-ivory-3'), img('puffer-ivory-4')] }
    ],
    sizes: [{ label: 'M', qty: 4 }, { label: 'L', qty: 3 }, { label: 'XL', qty: 2 }, { label: 'XXL', qty: 1 }]
  },
  {
    id: 'blazer',
    name: 'بليزر كتان',
    kind: 'ملابس',
    cat: 'clothing',
    type: 'garment',
    price: 1725,
    compare: 2300,
    rating: 4.7,
    reviews: 16,
    badge: '',
    blurb: 'كتان مخلوط، قصّة مستقيمة، وكتف مسدل من غير حشو.',
    desc: 'بليزر من الكتان المخلوط بقصّة مستقيمة وكتف مسدل من غير حشو، بيتلبس فوق تيشيرت أو قميص.',
    details: ['كتان مخلوط', 'بطانة نصف طول', 'زرارين', 'جيبين أماميين'],
    fit: 'الموديل طوله 178 سم ولبس مقاس S.',
    material: 'كتان 55٪ قطن 45٪',
    dimensions: '',
    colors: [
      { id: 'sand', name: 'رمل', hex: '#E3DACA', family: 'cream',
        media: [img('blazer-sand-1'), img('blazer-sand-2')] }
    ],
    sizes: [{ label: 'S', qty: 3 }, { label: 'M', qty: 2 }, { label: 'L', qty: 4 }, { label: 'XL', qty: 1 }]
  },
  {
    id: 'hoodie',
    name: 'هودي قطن تقيل',
    kind: 'ملابس',
    cat: 'clothing',
    type: 'garment',
    price: 1150,
    compare: 0,
    rating: 4.8,
    reviews: 41,
    badge: '',
    blurb: 'قطن 380 جرام، بطانة مخملية خفيفة، وكابوشة بقطعة تقيل.',
    desc: 'هودي من قطن 380 جرام ببطانة مخملية خفيفة، جيب كنغر، وكابوشة بقطعة تقيل عشان تقف مظبوطة.',
    details: ['قطن 380 جرام', 'بطانة مخملية خفيفة', 'جيب كنغر', 'غسيل بارد'],
    fit: 'الموديل طوله 181 سم ولبس مقاس L.',
    material: 'قطن 80٪ بوليستر 20٪',
    dimensions: '',
    colors: [
      { id: 'charcoal', name: 'فحم', hex: '#2B2723', family: 'black', media: [img('hoodie-charcoal-1')] }
    ],
    sizes: [{ label: 'S', qty: 5 }, { label: 'M', qty: 7 }, { label: 'L', qty: 5 }, { label: 'XL', qty: 3 }]
  }
];

export const POLICY = {
  shipping: {
    title: 'سياسة الشحن',
    body: [
      ['التغطية', 'بنشحن لكل محافظات مصر. القاهرة والجيزة والإسكندرية 1–2 يوم عمل، وباقي المحافظات 2–4 أيام عمل.'],
      ['التكلفة', 'الشحن 60 جنيه، ومجاني على الأوردرات اللي فوق 2000 جنيه.'],
      ['التغليف', 'القطعة بتتحط في كيس قماشي وبتتقفل، والشنط بتتحط في كيس قماشي وبعدين كارتونة.'],
      ['التتبع', 'بعتنا لك رسالة على واتساب برقم الأوردر، وبنكلمك قبل التسليم بيوم.']
    ]
  },
  returns: {
    title: 'الاسترجاع والاستبدال',
    body: [
      ['المدة', '14 يوم من يوم الاستلام.'],
      ['الشروط', 'القطعة متلبستش ومتغسلتش، والتاجات موجودة. الشنط بترجع بكيسها.'],
      ['الطريقة', 'كلمنا على واتساب برقم الأوردر، وبنبعت حد يستلم القطعة من عندك.'],
      ['الفلوس', 'بترجع كاش عند الاستلام أو تحويل، خلال 3 أيام عمل من استلام القطعة.']
    ]
  },
  privacy: {
    title: 'الخصوصية',
    body: [
      ['اللي بنجمعه', 'الاسم والتليفون والعنوان عشان نوصّل الأوردر، وبنحتفظ بيهم لحد ما تطلب مسحهم.'],
      ['مين بيشوفهم', 'الأدمن بس. الأوردرات مقفولة على مستوى قاعدة البيانات، ومحدش غير الأدمن يقدر يقراها.'],
      ['مفيش بيع بيانات', 'مفيش مشاركة أو بيع لأي طرف تالت، ومفيش إعلانات بتتبعك على الموقع.'],
      ['حقوقك', 'تقدر تطلب مسح بياناتك في أي وقت من واتساب، وبنمسحها خلال 7 أيام.']
    ]
  }
};

export const SIZE_CHART = [
  ['المقاس', 'الصدر (سم)', 'الطول (سم)', 'الكتف (سم)'],
  ['S', '104', '68', '48'],
  ['M', '110', '70', '50'],
  ['L', '116', '72', '52'],
  ['XL', '122', '74', '54'],
  ['XXL', '128', '76', '56']
];

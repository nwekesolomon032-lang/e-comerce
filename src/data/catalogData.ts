import type {StoreCoupon, StoreProduct, StoreSettings} from '../types/store';

export const ASSET_HERO = '/src/assets/images/hero_maren_editorial_1796766957071.jpg';
export const ASSET_ACOUSTIC = '/src/assets/images/product_acoustic_monolith_1796766956051.jpg';
export const ASSET_LEATHER = '/src/assets/images/product_leather_weekender_1796766956607.jpg';
export const ASSET_CERAMIC = '/src/assets/images/product_ceramic_carafe_1796766957688.jpg';
export const ASSET_LAMP = '/src/assets/images/product_brass_desk_lamp_1796766958191.jpg';
export const ASSET_THROW = '/src/assets/images/product_merino_throw_1796766958657.jpg';

export const STORE_CATEGORIES = [
  'All',
  'Audio & Objects',
  'Leather Goods',
  'Ceramics',
  'Lighting',
  'Textiles',
] as const;

export const STORE_COLLECTIONS = [
  {
    id: 'sound-architecture',
    name: 'Sound & Architecture',
    subtitle: 'CNC-milled acoustic monitors and resonant desk hardware.',
    story:
      'Engineered to sit comfortably alongside travertine, raw timber, and architectural concrete, our acoustic pieces favor tactile rotary attenuation and low-volume vocal clarity over plastic shells.',
    materialsFocus: '6061 Machined Aluminum · Anodized Steel · Weighted Limestone',
    origin: 'Copenhagen & Brooklyn Assembly',
    image: ASSET_ACOUSTIC,
    itemLabel: 'Precision Audio',
  },
  {
    id: 'travel-carry',
    name: 'Travel & Carry',
    subtitle: 'Vegetable-tanned Italian saddle leather engineered for transit.',
    story:
      'Cut from heavyweight Tuscan shoulder hides drum-dyed with chestnut and mimosa bark extracts, every carryall is stitched with waxed linen thread and fitted with solid sand-cast brass.',
    materialsFocus: 'Tuscan Full-Grain Hide · Cast Brass · Organic Canvas',
    origin: 'Santa Croce sull’Arno, Italy',
    image: ASSET_LEATHER,
    itemLabel: 'Leather Goods',
  },
  {
    id: 'tableware-ritual',
    name: 'Tableware & Ritual',
    subtitle: 'Reduction-fired volcanic stoneware and quiet morning vessels.',
    story:
      'Wheel-thrown in small numbered kiln firings where raw iron-rich basalt clay meets translucent vitrified interior glaze, balancing thermal warmth with quiet matte texture.',
    materialsFocus: 'Volcanic Basalt Clay · Vitrified Mineral Glaze',
    origin: 'Bornholm Kiln Workshop',
    image: ASSET_CERAMIC,
    itemLabel: 'Hand-Thrown Ceramics',
  },
  {
    id: 'light-brass',
    name: 'Light & Brass',
    subtitle: 'Warm stone alabaster diffusers cantilevered on solid aged bronze.',
    story:
      'Each shade is turned from solid Aragon alabaster so natural mineral veining softens 2700K illumination into warm, glare-free desk and bedside atmosphere.',
    materialsFocus: 'Spanish Aragon Alabaster · Unlacquered Bronze · Silk Cord',
    origin: 'Valencia & New York Studio',
    image: ASSET_LAMP,
    itemLabel: 'Architectural Lighting',
  },
  {
    id: 'living-textiles',
    name: 'Living Textiles',
    subtitle: 'Undyed merino wool and Belgian flax woven in small loom batches.',
    story:
      'Loomed entirely without chemical bleaches or synthetic dyes, pairing lofty extra-fine merino fleece with long-staple Belgian flax for crisp architectural drape across seasons.',
    materialsFocus: 'Undyed Extra-Fine Merino · Belgian Long-Staple Flax',
    origin: 'Northern Portugal Looms',
    image: ASSET_THROW,
    itemLabel: 'Woven Merino',
  },
  {
    id: 'atelier-editions',
    name: 'Atelier Editions',
    subtitle: 'Curated multi-piece gallery sets pairing stone, metal, and hide.',
    story:
      'Multi-object architectural compositions curated directly from our Mercer Street listening gallery, boxed together in protective pine crating at collector pricing.',
    materialsFocus: 'Mixed Stone, 6061 Aluminum & Saddle Leather',
    origin: 'New York Mercer Gallery',
    image: ASSET_HERO,
    itemLabel: 'Collector Sets',
  },
] as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'VEYORA',
  announcementText: 'Complimentary insured courier shipping on orders over $350 — Edition 04 now open',
  announcementVisible: true,
  heroEyebrow: 'VEYORA — EDITION 04',
  heroHeadline: 'Objects Shaped for Quiet Spaces',
  heroSubtitle:
    'Small-batch acoustic hardware, solid alabaster lighting, hand-thrown stoneware, and vegetable-tanned carry goods crafted from honest materials.',
  heroImageUrl: ASSET_HERO,
  heroCtaLabel: 'Explore the Collection',
  promoEyebrow: 'MATERIAL HONESTY — MADE TO AGE',
  promoHeadline: 'Limited Run: Gallery Plinth Pairing',
  promoBody:
    'Pair any Lighting or Acoustic piece with a Stoneware Vessel and receive complimentary insured express dispatch across North America & Europe.',
  freeShippingThresholdCents: 35000,
  standardShippingCents: 1800,
  expressShippingCents: 3600,
  supportEmail: 'concierge@veyora.com',
  supportPhone: '+1 (212) 555-0184',
  studioAddress: '48 Mercer Street, Floor 3, New York, NY 10013',
};

export const INITIAL_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-monolith-01',
    slug: 'monolith-01-acoustic-speaker',
    sku: 'VY-AUD-01',
    title: 'Audium Monolith 01 Monitor',
    category: 'Audio & Objects',
    collection: 'Sound & Architecture',
    priceCents: 68000,
    compareAtCents: 0,
    shortDesc: 'CNC-milled brushed aluminum wireless speaker with tactile rotary attenuator.',
    description:
      'Machined from a single billet of architectural 6061 aluminum and paired with a micro-perforated anodized steel grille. Tuned for warm near-field vocal clarity and low-volume room presence without digital harshness.',
    materials: 'Brushed 6061 aluminum, powder-coated steel acoustic grille, weighted limestone damping base',
    dimensions: '210 × 210 × 154 mm · 4.2 kg',
    images: [ASSET_ACOUSTIC, ASSET_HERO],
    variants: [
      {id: 'v-alu-obs', name: 'Brushed Aluminum / Obsidian', colorHex: '#B8B8B4', size: 'Standard', stock: 14},
      {id: 'v-slate-br', name: 'Smoked Slate / Steel', colorHex: '#3A3A38', size: 'Standard', stock: 6},
    ],
    totalStock: 20,
    badge: 'Flagship Audio',
    newArrival: true,
    bestSeller: true,
    published: true,
    salesCount: 42,
  },
  {
    id: 'prod-saddle-weekender',
    slug: 'saddle-weekender-carryall',
    sku: 'VY-LTH-02',
    title: 'Saddle Leather Weekender',
    category: 'Leather Goods',
    collection: 'Travel & Carry',
    priceCents: 54000,
    compareAtCents: 0,
    shortDesc: 'Full-grain vegetable-tanned cognac hide duffle with solid cast brass buckles.',
    description:
      'Cut from heavyweight Tuscan vegetable-tanned shoulder leather that develops a deep patina with every journey. Lined in raw organic cotton canvas with an internal suspended 16-inch laptop sleeve and detachable padded shoulder strap.',
    materials: 'Full-grain Tuscan vegetable-tanned leather, solid cast brass hardware, waxed linen thread',
    dimensions: '520 × 280 × 260 mm · 38L Capacity',
    images: [ASSET_LEATHER, ASSET_HERO],
    variants: [
      {id: 'v-cognac', name: 'Warm Cognac', colorHex: '#7B4628', size: '38L', stock: 9},
      {id: 'v-espresso', name: 'Deep Espresso', colorHex: '#332219', size: '38L', stock: 5},
    ],
    totalStock: 14,
    badge: 'Small Batch',
    newArrival: false,
    bestSeller: true,
    published: true,
    salesCount: 38,
  },
  {
    id: 'prod-basalt-carafe',
    slug: 'basalt-stoneware-carafe-set',
    sku: 'VY-CER-03',
    title: 'Basalt Stoneware Carafe & Cups',
    category: 'Ceramics',
    collection: 'Tableware & Ritual',
    priceCents: 16500,
    compareAtCents: 19500,
    shortDesc: 'Three-piece wheel-thrown dark volcanic clay carafe and two raw-sand tumblers.',
    description:
      'Hand-thrown by ceramicist Henrik Lindqvist in small kiln firings. Unlacquered matte basalt exterior meets a food-safe vitrified interior glaze so thermal retention remains balanced for tea, pour-over coffee, or chilled water.',
    materials: 'Reduction-fired volcanic stoneware, unglazed tactile rim, vitrified interior',
    dimensions: 'Carafe 950 ml · Tumblers 180 ml each',
    images: [ASSET_CERAMIC, ASSET_HERO],
    variants: [
      {id: 'v-basalt-duo', name: 'Basalt & Raw Sand', colorHex: '#2D2C2B', size: '3-Piece Set', stock: 18},
      {id: 'v-kiln-clay', name: 'Warm Chalk & Ash', colorHex: '#ACA293', size: '3-Piece Set', stock: 4},
    ],
    totalStock: 22,
    badge: 'Kiln Batch 07',
    newArrival: true,
    bestSeller: true,
    published: true,
    salesCount: 54,
  },
  {
    id: 'prod-alabaster-lamp',
    slug: 'alabaster-cantilever-desk-lamp',
    sku: 'VY-LGT-04',
    title: 'Alabaster Cantilever Lamp',
    category: 'Lighting',
    collection: 'Light & Brass',
    priceCents: 42000,
    compareAtCents: 0,
    shortDesc: 'Turned Spanish alabaster cylinder suspended from a solid aged-bronze arm.',
    description:
      'Every natural mineral vein inside the hand-turned alabaster shade diffuses warm 2700K LED illumination into a calm amber glow. Weighted solid bronze base includes a silent brass rotary dimmer built into the rear plinth.',
    materials: 'Carved Spanish alabaster stone, patinated solid bronze, woven silk cord',
    dimensions: '410 × 160 × 380 mm · 2700K Warm Dim',
    images: [ASSET_LAMP],
    variants: [
      {id: 'v-aged-bronze', name: 'Aged Bronze / Cream Alabaster', colorHex: '#7A6244', size: 'Desk Size', stock: 7},
      {id: 'v-dark-bronze', name: 'Oil-Rubbed Bronze', colorHex: '#3B3025', size: 'Desk Size', stock: 3},
    ],
    totalStock: 10,
    badge: 'Limited Run',
    newArrival: true,
    bestSeller: true,
    published: true,
    salesCount: 29,
  },
  {
    id: 'prod-merino-throw',
    slug: 'herringbone-merino-studio-throw',
    sku: 'VY-TXT-05',
    title: 'Herringbone Merino Studio Throw',
    category: 'Textiles',
    collection: 'Living Textiles',
    priceCents: 24500,
    compareAtCents: 0,
    shortDesc: 'Heavyweight undyed extra-fine merino wool and Belgian flax herringbone weave.',
    description:
      'Loomed in northern Portugal from completely undyed natural fleece blended with unbleached flax linen for crisp drape and breathability year-round. Finished with hand-knotted selvedge fringe.',
    materials: '70% Extra-fine undyed merino wool, 30% Belgian long-staple flax linen',
    dimensions: '1450 × 2100 mm · 980 g',
    images: [ASSET_THROW],
    variants: [
      {id: 'v-oatmeal', name: 'Undyed Oatmeal', colorHex: '#CFC5B4', size: 'Studio Throw', stock: 16},
      {id: 'v-sandstone', name: 'Warm Sandstone', colorHex: '#B6A994', size: 'Oversized Bed', stock: 8},
    ],
    totalStock: 24,
    badge: 'Undyed Fleece',
    newArrival: true,
    bestSeller: false,
    published: true,
    salesCount: 21,
  },
  {
    id: 'prod-gallery-ensemble',
    slug: 'gallery-plinth-collector-set',
    sku: 'VY-EDT-06',
    title: 'Gallery Plinth Collector Set',
    category: 'Audio & Objects',
    collection: 'Atelier Editions',
    priceCents: 89000,
    compareAtCents: 98000,
    shortDesc: 'Matched architectural suite pairing acoustic sound, volcanic ceramic, and stitched folio.',
    description:
      'Curated directly from our Mercer Street listening gallery. Combines our brushed aluminum wireless acoustic monitor with a hand-thrown basalt carafe set and stitched espresso desk folio at an edition collector saving.',
    materials: 'Brushed 6061 aluminum, volcanic stoneware, Tuscan saddle leather',
    dimensions: 'Complete Three-Piece Suite · Boxed in Pine Crate',
    images: [ASSET_HERO, ASSET_ACOUSTIC, ASSET_CERAMIC],
    variants: [
      {id: 'v-complete', name: 'Complete 3-Piece Ensemble', colorHex: '#8B5E34', size: 'Full Suite', stock: 5},
    ],
    totalStock: 5,
    badge: 'Edition 04',
    newArrival: true,
    bestSeller: false,
    published: true,
    salesCount: 11,
  },
];

export const DEFAULT_COUPONS: StoreCoupon[] = [
  {
    id: 'ATELIER10',
    code: 'ATELIER10',
    type: 'percent',
    value: 10,
    minSubtotalCents: 20000,
    active: true,
    description: '10% off orders of $200 or more',
  },
  {
    id: 'EDITION50',
    code: 'EDITION50',
    type: 'fixed',
    value: 5000,
    minSubtotalCents: 45000,
    active: true,
    description: '$50 off Collector & Lighting purchases over $450',
  },
];

export const BRAND_FAQS = [
  {
    question: 'How long does studio dispatch take?',
    answer:
      'In-stock objects dispatch within 1–2 business days from our Brooklyn fulfillment workshop with insured tracking. Custom alabaster lighting runs may add 3–5 days for bench testing.',
  },
  {
    question: 'What is your return & exchange policy?',
    answer:
      'Unused items in original stone-foam or pine-crate packaging may be returned or exchanged within 30 days of delivery. Contact support with your order number for a prepaid courier label.',
  },
  {
    question: 'Do acoustic and lighting products include international voltage?',
    answer:
      'Yes. Both the Audium Monolith 01 Monitor and Alabaster Cantilever Lamp support universal 100–240V AC input and ship with interchangeable regional plugs based on your delivery country.',
  },
  {
    question: 'How should I care for unlacquered brass and Tuscan leather?',
    answer:
      'Both bronze and vegetable-tanned saddle hide are left unsealed so they patina naturally with touch. Wipe bronze with a dry soft cloth and condition leather annually with neutral beeswax balm.',
  },
];

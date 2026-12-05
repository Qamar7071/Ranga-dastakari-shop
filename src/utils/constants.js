// Default configuration. Every value here can be changed by the owner in
// Admin > Settings; Firestore values always win over these defaults.

export const DEFAULT_OCCASIONS = [
  { id: 'birthday', label: 'Birthday', blurb: 'Playful amigurumi, name pieces and keepsakes they will actually keep.' },
  { id: 'anniversary', label: 'Anniversary', blurb: 'Flowers that never wilt and wall art that tells your story.' },
  { id: 'wedding', label: 'Wedding', blurb: 'Name signs, bouquets and heirloom pieces for the big day.' },
  { id: 'valentines', label: "Valentine's Day", blurb: 'Forever bouquets and little tokens, stitched with love.' },
  { id: 'mothers-day', label: "Mother's Day", blurb: 'Soft, thoughtful gifts for the woman who taught you everything.' },
  { id: 'graduation', label: 'Graduation', blurb: 'Celebrate the milestone with something handmade and personal.' },
  { id: 'eid', label: 'Eid', blurb: 'Festive frocks, eidi gifts and name keepsakes for the family.' },
  { id: 'newborn', label: 'Newborn', blurb: 'Welcome the little one with frocks, blankets and lovey sets.' },
  { id: 'other', label: 'Something else', blurb: 'Housewarming, thank-you or just because. We will make it special.' },
]

export const DEFAULT_SETTINGS = {
  store: {
    name: 'Rang-o-Dastakari',
    tagline: 'Handmade With Love, Designed By You.',
    whatsapp: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    hours: 'Mon–Sat, 11am – 7pm',
    socials: { instagram: '', facebook: '', tiktok: '' },
    shippingFee: 250,
    freeShippingOver: 5000,
    currency: 'PKR',
    announcement: ['Cash on Delivery across Pakistan', 'Every piece is handmade to order', 'Free delivery over Rs 5,000'],
  },
  pricing: {
    complexity: { simple: 1, standard: 1.15, intricate: 1.35 },
    materialSurcharge: {
      'Milk cotton': 0,
      'Cotton yarn': 0,
      Acrylic: 0,
      'Wool blend': 300,
      'Velvet chenille': 400,
      'Printed cotton fabric': 0,
      'Wire core': 150,
    },
    extraColorFee: 150,
    personalization: { flat: 300, freeChars: 5, perChar: 40 },
    qtyTiers: [
      { minQty: 5, percent: 5 },
      { minQty: 10, percent: 10 },
    ],
    roundTo: 10,
    customExtraDays: 2,
    unitsPerExtraDay: 2,
    shippingDays: { min: 2, max: 4 },
    readyDispatchDays: { min: 1, max: 2 },
  },
  catalog: {
    occasions: DEFAULT_OCCASIONS,
  },
}

export const COMPLEXITY_OPTIONS = [
  { id: 'simple', label: 'Simple' },
  { id: 'standard', label: 'Standard' },
  { id: 'intricate', label: 'Intricate' },
]

export const AVAILABILITY = {
  in_stock: { label: 'In stock', tone: 'sage' },
  made_to_order: { label: 'Made to order', tone: 'beige' },
  out_of_stock: { label: 'Out of stock', tone: 'muted' },
}

export const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
]

export const CONTACT_SUBJECTS = ['Custom order question', 'Order status', 'Bulk / event order', 'Collaboration', 'Other']

// Placeholder hero artwork (cropped from reference screenshots). Replace with
// your own photography before launch: put files in /public and update paths.
export const HERO_IMAGES = [
  { src: '/demo/sunflower-pot.webp', alt: 'Crochet sunflower in a small pot' },
  { src: '/demo/name-sweaters.webp', alt: 'Cream sweaters with crocheted names' },
  { src: '/demo/lilac-bow-frock.webp', alt: 'Lilac crochet baby frock on a hanger' },
  { src: '/demo/flower-bouquet.webp', alt: 'Crochet flower bouquet with pink ribbon' },
  { src: '/demo/name-garland.webp', alt: 'Pastel crochet name garland' },
]

export const STORAGE_KEYS = {
  bag: 'rod_bag_v1',
  coupon: 'rod_coupon_v1',
  wishlist: 'rod_wishlist_v1',
  studio: 'rod_studio_v1',
  studioRef: 'rod_studio_ref_v1',
  recentlyViewed: 'rod_recent_v1',
  preloaderSeen: 'rod_preloader_seen',
}

export const MAX_REFERENCE_MB = 5

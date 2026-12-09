import { slugify } from '../../../utils/slug'

/** Form state for a product, and the conversion to and from the Firestore document. */
export const BLANK_PRODUCT = {
  name: '', slug: '', description: '', categoryId: '', basePrice: '', compareAtPrice: '',
  availability: 'made_to_order', stock: '', lowStockThreshold: 2, makingDays: { min: 3, max: 6 },
  materials: 'Milk cotton', complexity: 'standard', colors: [{ name: 'Cream', hex: '#F3EDE2', imageIndex: 0 }],
  includedColors: 1, maxColors: 3, sizes: [{ id: 'standard', label: 'Standard', multiplier: 1 }],
  occasions: [], tags: '', customizable: true, personalization: { enabled: false, maxChars: 12 }, maxQty: 20,
  featured: false, status: 'active', story: { note: '', hoursToMake: '', yarn: '' }, care: { wash: '', dry: '', store: '', notes: '' },
  images: [],
}

export const HEX = /^#[0-9a-f]{6}$/i
export const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)

export const toForm = (p) => ({
  ...BLANK_PRODUCT,
  ...p,
  basePrice: String(p.basePrice ?? ''),
  compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
  stock: p.stock ?? '',
  materials: (p.materials || []).join(', '),
  tags: (p.tags || []).join(', '),
  story: { ...BLANK_PRODUCT.story, ...(p.story || {}), hoursToMake: p.story?.hoursToMake ?? '' },
  care: { ...BLANK_PRODUCT.care, ...(p.care || {}) },
  personalization: { ...BLANK_PRODUCT.personalization, ...(p.personalization || {}) },
  makingDays: { ...BLANK_PRODUCT.makingDays, ...(p.makingDays || {}) },
})

/** A seller's product URL: readable name plus part of the id, so two shops never clash. */
export const sellerSlug = (name, id) => [slugify(name).slice(0, 60), id.slice(0, 6).toLowerCase()].filter(Boolean).join('-')

export function validateProduct(f, { needSlug = true } = {}) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Enter a product name (at least 2 characters).'
  if (needSlug && !slugify(f.slug)) e.slug = 'Enter a URL slug.'
  if (!f.categoryId) e.categoryId = 'Choose a category.'
  if (f.description.length > 3000) e.description = 'Use 3000 characters or fewer.'
  if (!(Number(f.basePrice) > 0 && Number(f.basePrice) <= 1000000)) e.basePrice = 'Enter a base price between 1 and 1,000,000.'
  if (f.compareAtPrice && !(Number(f.compareAtPrice) > 0)) e.compareAtPrice = 'Enter a valid price or leave empty.'
  if (f.availability === 'in_stock' && !(f.stock !== '' && Number.isInteger(Number(f.stock)) && Number(f.stock) >= 0)) e.stock = 'Enter how many are in stock.'
  if (!(Number(f.makingDays.min) >= 0 && Number(f.makingDays.max) >= Number(f.makingDays.min))) e.makingDays = 'Max days must be at least min days.'
  if (!f.colors.length) e.colors = 'Add at least one colour.'
  else if (f.colors.length > 20) e.colors = 'Use 20 colours or fewer.'
  else if (f.colors.some((c) => !c.name.trim() || !HEX.test(c.hex))) e.colors = 'Every colour needs a name and a valid colour.'
  else if (new Set(f.colors.map((c) => c.name.trim().toLowerCase())).size !== f.colors.length) e.colors = 'Colour names must be unique.'
  if (f.sizes.length > 12) e.sizes = 'Use 12 sizes or fewer.'
  else if (f.sizes.some((s) => !s.label.trim() || !(Number(s.multiplier) > 0))) e.sizes = 'Every size needs a label and a multiplier above 0.'
  else if (new Set(f.sizes.map((s) => s.id)).size !== f.sizes.length) e.sizes = 'Size labels must be unique.'
  if (!(Number(f.includedColors) >= 1 && Number(f.maxColors) >= Number(f.includedColors))) e.maxColors = 'Max colours must be at least the included colours, and at least 1.'
  if (f.personalization.enabled && !(Number(f.personalization.maxChars) >= 1 && Number(f.personalization.maxChars) <= 60)) e.maxChars = 'Max characters must be between 1 and 60.'
  if (!(Number(f.maxQty) >= 1 && Number(f.maxQty) <= 500)) e.maxQty = 'Max quantity must be between 1 and 500.'
  if (f.status === 'active' && !f.images.length) e.images = 'Add at least one photo before publishing, or save as a draft.'
  return e
}

/** The Firestore fields both the admin and sellers write. */
export function toProductData(form, { slug, category }) {
  return {
    name: form.name.trim(),
    slug,
    description: form.description.trim(),
    categoryId: form.categoryId,
    categoryName: category?.name || '',
    categorySlug: category?.slug || '',
    basePrice: Math.round(Number(form.basePrice)),
    compareAtPrice: form.compareAtPrice ? Math.round(Number(form.compareAtPrice)) : null,
    availability: form.availability,
    stock: form.availability === 'in_stock' ? Number(form.stock) : null,
    lowStockThreshold: Number(form.lowStockThreshold) || 0,
    makingDays: { min: Number(form.makingDays.min), max: Number(form.makingDays.max) },
    materials: list(form.materials),
    complexity: form.complexity,
    colors: form.colors.map((c) => ({ name: c.name.trim(), hex: c.hex, imageIndex: Number.isInteger(c.imageIndex) ? c.imageIndex : null })),
    includedColors: Number(form.includedColors),
    maxColors: Number(form.maxColors),
    sizes: form.sizes.map((s) => ({ id: s.id, label: s.label.trim(), multiplier: Number(s.multiplier) })),
    occasions: form.occasions,
    tags: list(form.tags),
    customizable: !!form.customizable,
    personalization: { enabled: !!form.personalization.enabled, maxChars: Number(form.personalization.maxChars) || 0 },
    maxQty: Number(form.maxQty),
    status: form.status,
    story: { note: form.story.note.trim(), hoursToMake: form.story.hoursToMake ? Number(form.story.hoursToMake) : null, yarn: form.story.yarn.trim() },
    care: Object.fromEntries(Object.entries(form.care).map(([k, v]) => [k, (v || '').trim()])),
    images: form.images.map(({ url, path, alt }) => ({ url, path: path || '', alt: alt || form.name.trim() })),
  }
}

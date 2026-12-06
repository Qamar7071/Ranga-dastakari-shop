import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, ArrowLeft, ArrowRight, Save, ImagePlus, Loader2 } from 'lucide-react'
import { AdminHeader, Panel } from '../../components/admin/AdminUI'
import { Button } from '../../components/common/Button'
import { Input, Textarea, Select, Toggle } from '../../components/common/Field'
import { PageLoader, ErrorState, Notice } from '../../components/common/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getProduct, saveProduct, newProductId, isSlugTaken } from '../../services/productService'
import { listCategories } from '../../services/categoryService'
import { uploadImage, deleteFile } from '../../services/storageService'
import { slugify } from '../../utils/slug'
import { priceRange } from '../../utils/product'
import { formatPrice } from '../../utils/format'
import { COMPLEXITY_OPTIONS } from '../../utils/constants'
import { friendlyFirebaseError } from '../../utils/validation'

const BLANK = {
  name: '', slug: '', description: '', categoryId: '', basePrice: '', compareAtPrice: '',
  availability: 'made_to_order', stock: '', lowStockThreshold: 2, makingDays: { min: 3, max: 6 },
  materials: 'Milk cotton', complexity: 'standard', colors: [{ name: 'Cream', hex: '#F3EDE2', imageIndex: 0 }],
  includedColors: 1, maxColors: 3, sizes: [{ id: 'standard', label: 'Standard', multiplier: 1 }],
  occasions: [], tags: '', customizable: true, personalization: { enabled: false, maxChars: 12 }, maxQty: 20,
  featured: false, status: 'active', story: { note: '', hoursToMake: '', yarn: '' }, care: { wash: '', dry: '', store: '', notes: '' },
  images: [],
}

const toForm = (p) => ({
  ...BLANK,
  ...p,
  basePrice: String(p.basePrice ?? ''),
  compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : '',
  stock: p.stock ?? '',
  materials: (p.materials || []).join(', '),
  tags: (p.tags || []).join(', '),
  story: { ...BLANK.story, ...(p.story || {}) },
  care: { ...BLANK.care, ...(p.care || {}) },
  personalization: { ...BLANK.personalization, ...(p.personalization || {}) },
  makingDays: { ...BLANK.makingDays, ...(p.makingDays || {}) },
})

const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)
const HEX = /^#[0-9a-f]{6}$/i

function validateProduct(f) {
  const e = {}
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!f.slug.trim()) e.slug = 'Slug is required.'
  if (!f.categoryId) e.categoryId = 'Choose a category.'
  if (!(Number(f.basePrice) > 0)) e.basePrice = 'Enter a base price above 0.'
  if (f.compareAtPrice && !(Number(f.compareAtPrice) > 0)) e.compareAtPrice = 'Enter a valid price or leave empty.'
  if (f.availability === 'in_stock' && !(Number.isInteger(Number(f.stock)) && Number(f.stock) >= 0 && f.stock !== '')) e.stock = 'Enter how many are in stock.'
  if (!(Number(f.makingDays.min) >= 0 && Number(f.makingDays.max) >= Number(f.makingDays.min))) e.makingDays = 'Max days must be at least min days.'
  if (!f.colors.length) e.colors = 'Add at least one colour.'
  if (f.colors.some((c) => !c.name.trim() || !HEX.test(c.hex))) e.colors = 'Every colour needs a name and a valid colour.'
  if (new Set(f.colors.map((c) => c.name.trim().toLowerCase())).size !== f.colors.length) e.colors = 'Colour names must be unique.'
  if (f.sizes.some((s) => !s.label.trim() || !(Number(s.multiplier) > 0))) e.sizes = 'Every size needs a label and a multiplier above 0.'
  if (new Set(f.sizes.map((s) => s.id)).size !== f.sizes.length) e.sizes = 'Size labels must be unique.'
  if (!(Number(f.includedColors) >= 1 && Number(f.maxColors) >= Number(f.includedColors))) e.maxColors = 'Max colours must be ≥ included colours ≥ 1.'
  if (f.personalization.enabled && !(Number(f.personalization.maxChars) >= 1 && Number(f.personalization.maxChars) <= 60)) e.maxChars = 'Max characters must be between 1 and 60.'
  if (!(Number(f.maxQty) >= 1 && Number(f.maxQty) <= 500)) e.maxQty = 'Max quantity must be between 1 and 500.'
  if (f.status === 'active' && !f.images.length) e.images = 'Add at least one photo before publishing (or save as draft).'
  return e
}

export default function ProductForm() {
  const { productId } = useParams()
  const isNew = !productId
  useDocumentTitle(isNew ? 'New product' : 'Edit product')
  const navigate = useNavigate()
  const catalog = useCatalog()
  const { pricing, occasions } = useSettings()
  const { toast } = useToast()
  const [id] = useState(() => productId || newProductId())
  const [form, setForm] = useState(BLANK)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [removedPaths, setRemovedPaths] = useState([])
  const [slugTouched, setSlugTouched] = useState(!isNew)

  useEffect(() => {
    let alive = true
    Promise.all([listCategories({ activeOnly: false }), isNew ? null : getProduct(productId)])
      .then(([cats, p]) => {
        if (!alive) return
        setCategories(cats)
        if (!isNew && !p) setLoadError('Product not found.')
        else if (p) setForm(toForm(p))
        else if (cats[0]) setForm((f) => ({ ...f, categoryId: cats[0].id }))
      })
      .catch((err) => alive && setLoadError(friendlyFirebaseError(err)))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [isNew, productId])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setNested = (key, patch) => setForm((f) => ({ ...f, [key]: { ...f[key], ...patch } }))

  const previewPrice = useMemo(() => {
    const p = { ...form, basePrice: Number(form.basePrice) || 0, materials: list(form.materials), sizes: form.sizes.map((s) => ({ ...s, multiplier: Number(s.multiplier) || 1 })) }
    return priceRange(p, pricing)
  }, [form, pricing])

  const onUpload = async (files) => {
    const arr = [...files].filter((f) => f.type.startsWith('image/'))
    if (!arr.length) return
    setUploading((n) => n + arr.length)
    for (const file of arr) {
      try {
        const img = await uploadImage(file, `products/${id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`)
        setForm((f) => ({ ...f, images: [...f.images, { ...img, alt: f.name }] }))
      } catch (err) {
        toast({ title: 'Upload failed', description: friendlyFirebaseError(err), tone: 'error' })
      } finally {
        setUploading((n) => n - 1)
      }
    }
  }

  const moveImage = (i, dir) => setForm((f) => {
    const images = [...f.images]
    const j = i + dir
    if (j < 0 || j >= images.length) return f
    ;[images[i], images[j]] = [images[j], images[i]]
    const remap = (idx) => (idx === i ? j : idx === j ? i : idx)
    return { ...f, images, colors: f.colors.map((c) => ({ ...c, imageIndex: Number.isInteger(c.imageIndex) ? remap(c.imageIndex) : null })) }
  })

  const removeImage = (i) => setForm((f) => {
    const img = f.images[i]
    if (img.path) setRemovedPaths((p) => [...p, img.path])
    return {
      ...f,
      images: f.images.filter((_, k) => k !== i),
      colors: f.colors.map((c) => ({ ...c, imageIndex: c.imageIndex === i ? null : c.imageIndex > i ? c.imageIndex - 1 : c.imageIndex })),
    }
  })

  const save = async (e) => {
    e.preventDefault()
    const errs = validateProduct(form)
    const slug = slugify(form.slug)
    if (!errs.slug && (await isSlugTaken(slug, id))) errs.slug = 'Another product already uses this slug.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast({ title: 'Please fix the highlighted fields', tone: 'error' })
      return
    }
    setSaving(true)
    const cat = categories.find((c) => c.id === form.categoryId)
    const data = {
      name: form.name.trim(),
      slug,
      description: form.description.trim(),
      categoryId: form.categoryId,
      categoryName: cat?.name || '',
      categorySlug: cat?.slug || '',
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
      featured: !!form.featured,
      status: form.status,
      story: { note: form.story.note.trim(), hoursToMake: form.story.hoursToMake ? Number(form.story.hoursToMake) : null, yarn: form.story.yarn.trim() },
      care: Object.fromEntries(Object.entries(form.care).map(([k, v]) => [k, (v || '').trim()])),
      images: form.images.map(({ url, path, alt }) => ({ url, path: path || '', alt: alt || form.name.trim() })),
    }
    try {
      await saveProduct(id, data, isNew)
      await Promise.all(removedPaths.map(deleteFile))
      catalog.reload()
      toast({ title: isNew ? 'Product created' : 'Product saved', description: data.name })
      navigate('/admin/products')
    } catch (err) {
      toast({ title: 'Could not save product', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />
  if (loadError) return <ErrorState message={loadError} />

  return (
    <form onSubmit={save} noValidate>
      <AdminHeader
        back={{ to: '/admin/products', label: 'Products' }}
        title={isNew ? 'New product' : form.name || 'Edit product'}
        description={`Shown price on the site: ${previewPrice.max > previewPrice.min ? `from ${formatPrice(previewPrice.min)} to ${formatPrice(previewPrice.max)}` : formatPrice(previewPrice.min)} (base × size × complexity).`}
        actions={<Button type="submit" icon={Save} loading={saving} disabled={uploading > 0}>{uploading ? 'Uploading…' : 'Save product'}</Button>}
      />
      {form.isDemo && <Notice className="mb-6">This is a <strong>sample</strong> product from the demo data. Replace its photo and details with your own, or delete it.</Notice>}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Basics">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="name" label="Product name" required value={form.name} error={errors.name} onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
              <Input id="slug" label="URL slug" required value={form.slug} error={errors.slug} hint={`/product/${slugify(form.slug) || '…'}`} onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value }) }} />
              <Select id="categoryId" label="Category" required value={form.categoryId} error={errors.categoryId} placeholder={categories.length ? undefined : 'Create a category first'} onChange={(e) => set({ categoryId: e.target.value })} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
              <Select id="status" label="Status" value={form.status} onChange={(e) => set({ status: e.target.value })} options={[{ value: 'active', label: 'Active (visible in shop)' }, { value: 'draft', label: 'Draft (hidden)' }]} />
              <Textarea id="description" className="sm:col-span-2" label="Description" rows={4} value={form.description} onChange={(e) => set({ description: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Photos">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {form.images.map((img, i) => (
                <div key={img.url} className="group relative aspect-square overflow-hidden rounded-xl bg-beige">
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[0.65rem] font-bold text-cream">Main</span>}
                  <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                    <button type="button" onClick={() => moveImage(i, -1)} className="rounded-full bg-white/90 p-1.5" aria-label="Move left"><ArrowLeft className="size-3.5" /></button>
                    <button type="button" onClick={() => removeImage(i)} className="rounded-full bg-white/90 p-1.5 text-danger" aria-label="Remove photo"><Trash2 className="size-3.5" /></button>
                    <button type="button" onClick={() => moveImage(i, 1)} className="rounded-full bg-white/90 p-1.5" aria-label="Move right"><ArrowRight className="size-3.5" /></button>
                  </div>
                </div>
              ))}
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D6CFBF] text-center text-xs font-semibold hover:border-terracotta">
                {uploading ? <Loader2 className="size-6 animate-spin text-terracotta" /> : <ImagePlus className="size-6 text-terracotta-dark" />}
                <span className="mt-1.5">{uploading ? `Uploading ${uploading}…` : 'Add photos'}</span>
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onUpload(e.target.files); e.target.value = '' }} />
              </label>
            </div>
            <p className="mt-3 text-xs muted">Photos are compressed in your browser (max 1600px, WebP) before upload. The first photo is the main one.</p>
            {errors.images && <p className="mt-2 text-sm text-danger" role="alert">{errors.images}</p>}
          </Panel>

          <Panel title="Colours">
            <div className="space-y-3">
              {form.colors.map((c, i) => (
                <div key={i} className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-2">
                  <input type="color" value={HEX.test(c.hex) ? c.hex : '#cccccc'} onChange={(e) => set({ colors: form.colors.map((x, k) => (k === i ? { ...x, hex: e.target.value } : x)) })} className="size-11 cursor-pointer rounded-xl border border-[#D6CFBF] bg-white p-1" aria-label={`Colour ${i + 1}`} />
                  <input value={c.name} placeholder="Colour name" onChange={(e) => set({ colors: form.colors.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} className="input-base" aria-label={`Colour ${i + 1} name`} />
                  <select value={Number.isInteger(c.imageIndex) ? c.imageIndex : ''} onChange={(e) => set({ colors: form.colors.map((x, k) => (k === i ? { ...x, imageIndex: e.target.value === '' ? null : Number(e.target.value) } : x)) })} className="input-base" aria-label={`Photo for colour ${i + 1}`}>
                    <option value="">No photo of this colour</option>
                    {form.images.map((_, k) => <option key={k} value={k}>Shown in photo {k + 1}</option>)}
                  </select>
                  <button type="button" onClick={() => set({ colors: form.colors.filter((_, k) => k !== i) })} className="rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label="Remove colour"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
            <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-3" onClick={() => set({ colors: [...form.colors, { name: '', hex: '#B9755B', imageIndex: null }] })}>Add colour</Button>
            {errors.colors && <p className="mt-2 text-sm text-danger" role="alert">{errors.colors}</p>}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input id="includedColors" type="number" min="1" label="Colours included in price" value={form.includedColors} onChange={(e) => set({ includedColors: e.target.value })} />
              <Input id="maxColors" type="number" min="1" label="Max colours a customer can pick" value={form.maxColors} error={errors.maxColors} onChange={(e) => set({ maxColors: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Sizes">
            <div className="space-y-3">
              {form.sizes.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_140px_auto] items-center gap-2">
                  <input value={s.label} placeholder="e.g. 0–3 months" onChange={(e) => set({ sizes: form.sizes.map((x, k) => (k === i ? { ...x, label: e.target.value, id: slugify(e.target.value) || `size-${k}` } : x)) })} className="input-base" aria-label={`Size ${i + 1} label`} />
                  <input type="number" step="0.05" min="0.1" value={s.multiplier} onChange={(e) => set({ sizes: form.sizes.map((x, k) => (k === i ? { ...x, multiplier: e.target.value } : x)) })} className="input-base" aria-label={`Size ${i + 1} price multiplier`} />
                  <button type="button" onClick={() => set({ sizes: form.sizes.filter((_, k) => k !== i) })} disabled={form.sizes.length === 1} className="rounded-full p-2 text-danger hover:bg-[#F6DCD6] disabled:opacity-30" aria-label="Remove size"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs muted">Multiplier × base price. 1 = base price, 1.25 = 25% more, 0.85 = 15% less.</p>
            <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-3" onClick={() => set({ sizes: [...form.sizes, { id: `size-${form.sizes.length}`, label: '', multiplier: 1 }] })}>Add size</Button>
            {errors.sizes && <p className="mt-2 text-sm text-danger" role="alert">{errors.sizes}</p>}
          </Panel>

          <Panel title="Handmade story & care card">
            <div className="grid gap-5 sm:grid-cols-2">
              <Textarea id="story-note" className="sm:col-span-2" label="Maker’s note" rows={3} value={form.story.note} onChange={(e) => setNested('story', { note: e.target.value })} />
              <Input id="story-hours" type="number" min="0" label="Hours to make" value={form.story.hoursToMake ?? ''} onChange={(e) => setNested('story', { hoursToMake: e.target.value })} />
              <Input id="story-yarn" label="Yarn used" value={form.story.yarn} onChange={(e) => setNested('story', { yarn: e.target.value })} />
              <Input id="care-wash" label="Washing" placeholder="Leave empty for default" value={form.care.wash} onChange={(e) => setNested('care', { wash: e.target.value })} />
              <Input id="care-dry" label="Drying" placeholder="Leave empty for default" value={form.care.dry} onChange={(e) => setNested('care', { dry: e.target.value })} />
              <Input id="care-store" label="Storing" placeholder="Leave empty for default" value={form.care.store} onChange={(e) => setNested('care', { store: e.target.value })} />
              <Input id="care-notes" label="Good to know" placeholder="Leave empty for default" value={form.care.notes} onChange={(e) => setNested('care', { notes: e.target.value })} />
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Pricing">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <Input id="basePrice" type="number" min="0" label="Base price (Rs)" required value={form.basePrice} error={errors.basePrice} onChange={(e) => set({ basePrice: e.target.value })} />
              <Input id="compareAtPrice" type="number" min="0" label="Compare-at price (Rs)" hint="Optional, shown crossed out" value={form.compareAtPrice} error={errors.compareAtPrice} onChange={(e) => set({ compareAtPrice: e.target.value })} />
              <Select id="complexity" label="Complexity" value={form.complexity} onChange={(e) => set({ complexity: e.target.value })} options={COMPLEXITY_OPTIONS.map((c) => ({ value: c.id, label: `${c.label} (×${pricing.complexity?.[c.id] ?? 1})` }))} />
              <Input id="materials" label="Materials" hint={`Comma separated. Surcharges are set in Settings: ${Object.keys(pricing.materialSurcharge || {}).join(', ') || 'none yet'}`} value={form.materials} onChange={(e) => set({ materials: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Availability">
            <div className="space-y-5">
              <Select id="availability" label="Availability" value={form.availability} onChange={(e) => set({ availability: e.target.value })} options={[{ value: 'in_stock', label: 'In stock (ready to ship)' }, { value: 'made_to_order', label: 'Made to order' }, { value: 'out_of_stock', label: 'Out of stock' }]} />
              {form.availability === 'in_stock' && (
                <div className="grid grid-cols-2 gap-4">
                  <Input id="stock" type="number" min="0" label="Stock" value={form.stock} error={errors.stock} onChange={(e) => set({ stock: e.target.value })} />
                  <Input id="lowStockThreshold" type="number" min="0" label="Low-stock alert at" value={form.lowStockThreshold} onChange={(e) => set({ lowStockThreshold: e.target.value })} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Input id="making-min" type="number" min="0" label="Making days (min)" value={form.makingDays.min} error={errors.makingDays} onChange={(e) => setNested('makingDays', { min: e.target.value })} />
                <Input id="making-max" type="number" min="0" label="Making days (max)" value={form.makingDays.max} onChange={(e) => setNested('makingDays', { max: e.target.value })} />
              </div>
              <Input id="maxQty" type="number" min="1" label="Max quantity per order" value={form.maxQty} error={errors.maxQty} onChange={(e) => set({ maxQty: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Customisation">
            <div className="space-y-4">
              <Toggle id="customizable" label="Available in the Customisation Studio" checked={form.customizable} onChange={(v) => set({ customizable: v })} />
              <Toggle id="personalization" label="Accepts a name or text" checked={form.personalization.enabled} onChange={(v) => setNested('personalization', { enabled: v })} />
              {form.personalization.enabled && <Input id="maxChars" type="number" min="1" max="60" label="Max characters" value={form.personalization.maxChars} error={errors.maxChars} onChange={(e) => setNested('personalization', { maxChars: e.target.value })} />}
              <Toggle id="featured" label="Featured on the home page" checked={form.featured} onChange={(v) => set({ featured: v })} />
            </div>
          </Panel>

          <Panel title="Occasions & tags">
            <fieldset className="flex flex-wrap gap-2">
              <legend className="mb-2 text-sm font-semibold">Show in Gift Finder for</legend>
              {occasions.map((o) => {
                const on = form.occasions.includes(o.id)
                return (
                  <button key={o.id} type="button" role="checkbox" aria-checked={on} onClick={() => set({ occasions: on ? form.occasions.filter((x) => x !== o.id) : [...form.occasions, o.id] })} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'border-ink bg-ink text-cream' : 'border-[#D6CFBF] bg-white'}`}>
                    {o.label}
                  </button>
                )
              })}
            </fieldset>
            <Input id="tags" className="mt-5" label="Search tags" hint="Comma separated, helps customers find it" value={form.tags} onChange={(e) => set({ tags: e.target.value })} />
          </Panel>
        </div>
      </div>
      <div className="mt-8 flex justify-end gap-3">
        <Button variant="ghost" to="/admin/products">Cancel</Button>
        <Button type="submit" icon={Save} loading={saving} disabled={uploading > 0}>Save product</Button>
      </div>
    </form>
  )
}

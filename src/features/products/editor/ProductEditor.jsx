import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save } from 'lucide-react'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Panel } from '../../../components/ui/Panel'
import { Button } from '../../../components/ui/Button'
import { Input, Textarea, Select, Toggle } from '../../../components/ui/Field'
import { PageLoader, ErrorState, Notice } from '../../../components/ui/Feedback'
import { useSettings } from '../../../context/SettingsContext'
import { useToast } from '../../../context/ToastContext'
import { getProduct, saveProduct, newProductId, isSlugTaken } from '../../../services/productService'
import { listCategories } from '../../../services/categoryService'
import { uploadImage, deleteFile } from '../../../services/storageService'
import { slugify } from '../../../utils/slug'
import { priceRange } from '../../../utils/product'
import { formatPrice } from '../../../utils/format'
import { COMPLEXITY_OPTIONS } from '../../../utils/constants'
import { friendlyFirebaseError } from '../../../utils/validation'
import { BLANK_PRODUCT, toForm, list, validateProduct, toProductData, sellerSlug } from './productForm'
import { PhotosField } from './PhotosField'
import { ColorsField, SizesField } from './OptionsFields'

/**
 * Create or edit a product. Used by the owner (mode "admin") and by approved sellers
 * (mode "seller", with `seller` = { uid, shopName }). Sellers do not pick a URL slug or the
 * "featured" flag, and their photos go to their own storage folder.
 */
export function ProductEditor({ mode, productId, seller, backTo }) {
  const isSeller = mode === 'seller'
  const isNew = !productId
  const navigate = useNavigate()
  const { pricing, occasions } = useSettings()
  const { toast } = useToast()
  const [id] = useState(() => productId || newProductId())
  const [form, setForm] = useState(BLANK_PRODUCT)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [removedPaths, setRemovedPaths] = useState([])
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [ownerName, setOwnerName] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([listCategories({ activeOnly: isSeller }), isNew ? null : getProduct(productId)])
      .then(([cats, p]) => {
        if (!alive) return
        setCategories(cats)
        if (!isNew && (!p || (isSeller && p.ownerId !== seller.uid))) setLoadError('We could not find this product in your shop.')
        else if (p) {
          setForm(toForm(p))
          setOwnerName(p.ownerId ? p.sellerName || '' : '')
        } else if (cats[0]) setForm((f) => ({ ...f, categoryId: cats[0].id }))
      })
      .catch((err) => alive && setLoadError(friendlyFirebaseError(err)))
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [isNew, productId, isSeller, seller?.uid])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setNested = (key, patch) => setForm((f) => ({ ...f, [key]: { ...f[key], ...patch } }))

  const previewPrice = useMemo(() => {
    const p = { ...form, basePrice: Number(form.basePrice) || 0, materials: list(form.materials), sizes: form.sizes.map((s) => ({ ...s, multiplier: Number(s.multiplier) || 1 })) }
    return priceRange(p, pricing)
  }, [form, pricing])

  const photoBase = isSeller ? `sellers/${seller.uid}/products/${id}` : `products/${id}`
  const onUpload = async (files) => {
    const arr = [...files].filter((f) => f.type.startsWith('image/'))
    if (!arr.length) return
    setUploading((n) => n + arr.length)
    for (const file of arr) {
      try {
        const img = await uploadImage(file, `${photoBase}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}`)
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
    const errs = validateProduct(form, { needSlug: !isSeller })
    const slug = isSeller ? (isNew ? sellerSlug(form.name, id) : form.slug) : slugify(form.slug)
    if (!isSeller && !errs.slug && (await isSlugTaken(slug, id))) errs.slug = 'Another product already uses this slug.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast({ title: 'Please fix the highlighted fields', tone: 'error' })
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }
    setSaving(true)
    const category = categories.find((c) => c.id === form.categoryId)
    const data = toProductData(form, { slug, category })
    if (isSeller) {
      data.sellerName = seller.shopName
      if (isNew) data.ownerId = seller.uid
    } else {
      data.featured = !!form.featured
    }
    try {
      await saveProduct(id, data, isNew)
      await Promise.all(removedPaths.map(deleteFile))
      toast({ title: isNew ? 'Product created' : 'Product saved', description: data.status === 'active' ? `${data.name} is live in the marketplace.` : `${data.name} is saved as a draft.` })
      navigate(backTo)
    } catch (err) {
      toast({ title: 'Could not save the product', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />
  if (loadError) return <ErrorState message={loadError} />

  const priceText = previewPrice.max > previewPrice.min ? `from ${formatPrice(previewPrice.min)} to ${formatPrice(previewPrice.max)}` : formatPrice(previewPrice.min)
  const saveLabel = uploading ? 'Uploading…' : 'Save product'

  return (
    <form onSubmit={save} noValidate>
      <PageHeader
        back={{ to: backTo, label: isSeller ? 'My products' : 'Products' }}
        title={isNew ? 'New product' : form.name || 'Edit product'}
        description={`Price buyers see: ${priceText} (base price × size × complexity, before customization).`}
        actions={<Button type="submit" variant="accent" icon={Save} loading={saving} disabled={uploading > 0}>{saveLabel}</Button>}
      />
      {form.isDemo && <Notice className="mb-6">This is a <strong>sample</strong> product from the demo data.</Notice>}
      {!isSeller && ownerName && <Notice className="mb-6">Listed by the seller <strong>{ownerName}</strong>. Your changes show in their shop too.</Notice>}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Basics">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="name" label="Product name" required value={form.name} error={errors.name} className={isSeller ? 'sm:col-span-2' : ''} onChange={(e) => set({ name: e.target.value, ...(slugTouched || isSeller ? {} : { slug: slugify(e.target.value) }) })} />
              {!isSeller && (
                <Input id="slug" label="URL slug" required value={form.slug} error={errors.slug} hint={`/product/${slugify(form.slug) || '…'}`} onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value }) }} />
              )}
              <Select id="categoryId" label="Category" required value={form.categoryId} error={errors.categoryId} placeholder={categories.length ? undefined : 'No categories yet'} onChange={(e) => set({ categoryId: e.target.value })} options={categories.map((c) => ({ value: c.id, label: c.name }))} />
              <Select id="status" label="Visibility" value={form.status} onChange={(e) => set({ status: e.target.value })} options={[{ value: 'active', label: 'Live in the marketplace' }, { value: 'draft', label: 'Draft (hidden)' }]} />
              <Textarea id="description" className="sm:col-span-2" label="Description" rows={4} maxLength={3000} value={form.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Photos">
            <PhotosField images={form.images} uploading={uploading} onUpload={onUpload} onMove={moveImage} onRemove={removeImage} error={errors.images} />
          </Panel>

          <Panel title="Colours" description="The colours a buyer can choose. Link a colour to a photo so the gallery switches to it.">
            <ColorsField colors={form.colors} images={form.images} onChange={(colors) => set({ colors })} error={errors.colors} />
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Input id="includedColors" type="number" min="1" label="Colours included in the price" value={form.includedColors} onChange={(e) => set({ includedColors: e.target.value })} />
              <Input id="maxColors" type="number" min="1" label="Most colours a buyer can pick" value={form.maxColors} error={errors.maxColors} onChange={(e) => set({ maxColors: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Sizes">
            <SizesField sizes={form.sizes} onChange={(sizes) => set({ sizes })} error={errors.sizes} />
          </Panel>

          <Panel title="Handmade story & care">
            <div className="grid gap-5 sm:grid-cols-2">
              <Textarea id="story-note" className="sm:col-span-2" label="Maker’s note" rows={3} value={form.story.note} onChange={(e) => setNested('story', { note: e.target.value })} />
              <Input id="story-hours" type="number" min="0" label="Hours to make" value={form.story.hoursToMake ?? ''} onChange={(e) => setNested('story', { hoursToMake: e.target.value })} />
              <Input id="story-yarn" label="Yarn used" value={form.story.yarn} onChange={(e) => setNested('story', { yarn: e.target.value })} />
              <Input id="care-wash" label="Washing" placeholder="Leave empty for the default" value={form.care.wash} onChange={(e) => setNested('care', { wash: e.target.value })} />
              <Input id="care-dry" label="Drying" placeholder="Leave empty for the default" value={form.care.dry} onChange={(e) => setNested('care', { dry: e.target.value })} />
              <Input id="care-store" label="Storing" placeholder="Leave empty for the default" value={form.care.store} onChange={(e) => setNested('care', { store: e.target.value })} />
              <Input id="care-notes" label="Good to know" placeholder="Leave empty for the default" value={form.care.notes} onChange={(e) => setNested('care', { notes: e.target.value })} />
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Pricing">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <Input id="basePrice" type="number" min="1" label="Base price (Rs)" required value={form.basePrice} error={errors.basePrice} onChange={(e) => set({ basePrice: e.target.value })} />
              <Input id="compareAtPrice" type="number" min="0" label="Compare-at price (Rs)" hint="Optional, shown crossed out" value={form.compareAtPrice} error={errors.compareAtPrice} onChange={(e) => set({ compareAtPrice: e.target.value })} />
              <Select id="complexity" label="Complexity" value={form.complexity} onChange={(e) => set({ complexity: e.target.value })} options={COMPLEXITY_OPTIONS.map((c) => ({ value: c.id, label: `${c.label} (×${pricing.complexity?.[c.id] ?? 1})` }))} />
              <Input id="materials" label="Materials" hint={`Comma separated. Material surcharges are set by ${isSeller ? 'CROCHÉA' : 'you in Settings'}: ${Object.keys(pricing.materialSurcharge || {}).join(', ') || 'none yet'}.`} value={form.materials} onChange={(e) => set({ materials: e.target.value })} />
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
                <Input id="makingDays" type="number" min="0" label="Making days (min)" value={form.makingDays.min} error={errors.makingDays} onChange={(e) => setNested('makingDays', { min: e.target.value })} />
                <Input id="making-max" type="number" min="0" label="Making days (max)" value={form.makingDays.max} onChange={(e) => setNested('makingDays', { max: e.target.value })} />
              </div>
              <Input id="maxQty" type="number" min="1" label="Most pieces per order" value={form.maxQty} error={errors.maxQty} onChange={(e) => set({ maxQty: e.target.value })} />
            </div>
          </Panel>

          <Panel title="Customization">
            <div className="space-y-4">
              <Toggle id="customizable" label="Buyers can customize colours and size" checked={form.customizable} onChange={(v) => set({ customizable: v })} />
              <Toggle id="personalization" label="Accepts a name or text" checked={form.personalization.enabled} onChange={(v) => setNested('personalization', { enabled: v })} />
              {form.personalization.enabled && <Input id="maxChars" type="number" min="1" max="60" label="Most characters" value={form.personalization.maxChars} error={errors.maxChars} onChange={(e) => setNested('personalization', { maxChars: e.target.value })} />}
              {!isSeller && <Toggle id="featured" label="Featured on the home page" checked={form.featured} onChange={(v) => set({ featured: v })} />}
            </div>
          </Panel>

          <Panel title="Occasions & tags">
            {occasions.length > 0 && (
              <fieldset className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm font-medium">Show in the gift finder for</legend>
                {occasions.map((o) => {
                  const on = form.occasions.includes(o.id)
                  return (
                    <button key={o.id} type="button" aria-pressed={on} onClick={() => set({ occasions: on ? form.occasions.filter((x) => x !== o.id) : [...form.occasions, o.id] })} className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${on ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/40'}`}>
                      {o.label}
                    </button>
                  )
                })}
              </fieldset>
            )}
            <Input id="tags" className="mt-5" label="Search tags" hint="Comma separated. Helps buyers find it." value={form.tags} onChange={(e) => set({ tags: e.target.value })} />
          </Panel>
        </div>
      </div>
      <div className="mt-8 flex justify-end gap-3">
        <Button variant="ghost" to={backTo}>Cancel</Button>
        <Button type="submit" variant="accent" icon={Save} loading={saving} disabled={uploading > 0}>{saveLabel}</Button>
      </div>
    </form>
  )
}

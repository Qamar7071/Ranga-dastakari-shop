import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Pencil, ChevronUp } from 'lucide-react'
import { StudioStepper } from '../../components/customization/StudioStepper'
import { PricePanel, PriceBreakdown } from '../../components/customization/PricePanel'
import { ColorSwatches, SizeSelector, ChipGroup } from '../../components/products/OptionPickers'
import { Button } from '../../components/common/Button'
import { Input, Textarea, Select, Checkbox } from '../../components/common/Field'
import { QuantityStepper } from '../../components/common/QuantityStepper'
import { ImageUploader } from '../../components/common/ImageUploader'
import { Modal } from '../../components/common/Modal'
import { PageLoader, EmptyState, Notice } from '../../components/common/Feedback'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { estimatePrice, estimateDelivery } from '../../utils/pricing'
import { defaultSizeId, productImage, priceRange } from '../../utils/product'
import { formatPrice, formatRange } from '../../utils/format'
import { compressImage, blobToDataUrl } from '../../utils/imageCompress'
import { readJSON, writeJSON } from '../../utils/localStore'
import { STORAGE_KEYS } from '../../utils/constants'
import { scrollToTop } from '../../hooks/useLenis'

const STEPS = ['Product', 'Colours & size', 'Quantity & occasion', 'Personalise', 'Review']
const EMPTY = { productId: '', sizeId: '', colors: [], material: '', qty: 1, occasion: '', text: '', instructions: '', step: 0, maxReached: 0 }

export const loadStudioDraft = () => ({ ...EMPTY, ...readJSON(STORAGE_KEYS.studio, {}) })
export const loadStudioRef = () => readJSON(STORAGE_KEYS.studioRef, null, globalThis.sessionStorage)
export const clearStudio = () => {
  writeJSON(STORAGE_KEYS.studio, null)
  writeJSON(STORAGE_KEYS.studioRef, null, globalThis.sessionStorage)
}

export function validateStudioStep(step, draft, product) {
  const e = {}
  if (step === 0 && !product) e.productId = 'Choose a piece to customise.'
  if (step === 1) {
    if (!draft.colors.length) e.colors = 'Choose at least one colour.'
    if (product?.sizes?.length && !draft.sizeId) e.sizeId = 'Choose a size.'
  }
  if (step === 2) {
    const max = product?.maxQty || 50
    if (!(draft.qty >= 1 && draft.qty <= max)) e.qty = `Quantity must be between 1 and ${max}.`
    if (!draft.occasion) e.occasion = 'Choose an occasion (or “Something else”).'
  }
  if (step === 3) {
    const max = product?.personalization?.maxChars || 0
    if (draft.text && draft.text.trim().length > max) e.text = `Use ${max} characters or fewer.`
    if (draft.instructions.length > 500) e.instructions = 'Keep instructions under 500 characters.'
  }
  return e
}

export default function Customize() {
  useDocumentTitle('Customisation Studio')
  const { slug } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { products, loading, getBySlug, getById, categories } = useCatalog()
  const { pricing, occasions } = useSettings()
  const [draft, setDraft] = useState(loadStudioDraft)
  const [ref, setRef] = useState(loadStudioRef)
  const [refBusy, setRefBusy] = useState(false)
  const [refError, setRefError] = useState('')
  const [errors, setErrors] = useState({})
  const [agree, setAgree] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [cat, setCat] = useState('')
  const topRef = useRef(null)

  const customizable = useMemo(() => products.filter((p) => p.customizable), [products])
  const product = getById(draft.productId)

  useEffect(() => { writeJSON(STORAGE_KEYS.studio, draft) }, [draft])

  const selectProduct = (p, jump = false) => {
    setDraft((d) => ({
      ...d,
      productId: p.id,
      sizeId: defaultSizeId(p) || '',
      colors: p.colors?.[0] ? [p.colors[0].name] : [],
      material: p.materials?.[0] || '',
      qty: 1,
      text: d.productId === p.id ? d.text : '',
      step: jump ? 1 : d.step,
      maxReached: jump ? Math.max(1, d.productId === p.id ? d.maxReached : 1) : d.productId === p.id ? d.maxReached : 0,
    }))
    setErrors({})
  }

  // Deep link: /customize/:slug preselects the product; ?occasion= preselects the occasion.
  useEffect(() => {
    if (loading) return
    if (slug) {
      const p = getBySlug(slug)
      if (p && p.customizable && draft.productId !== p.id) selectProduct(p, true)
    }
    const occ = params.get('occasion')
    if (occ && occasions.some((o) => o.id === occ)) setDraft((d) => ({ ...d, occasion: occ }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, slug])

  const set = (patch) => {
    setDraft((d) => ({ ...d, ...patch }))
    setErrors((e) => {
      const next = { ...e }
      Object.keys(patch).forEach((k) => delete next[k])
      return next
    })
  }

  const goTo = (step) => {
    setDraft((d) => ({ ...d, step, maxReached: Math.max(d.maxReached, step) }))
    setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }

  const next = () => {
    const e = validateStudioStep(draft.step, draft, product)
    setErrors(e)
    if (Object.keys(e).length) {
      document.getElementById(Object.keys(e)[0])?.focus?.()
      return
    }
    goTo(Math.min(STEPS.length - 1, draft.step + 1))
  }

  const est = product ? estimatePrice(product, draft, pricing) : null
  const delivery = product ? estimateDelivery(product, { qty: draft.qty, customized: true }, pricing) : null

  const pickReference = async (file) => {
    setRefBusy(true)
    setRefError('')
    try {
      const blob = await compressImage(file, { maxSize: 1400, quality: 0.8 })
      const dataUrl = await blobToDataUrl(blob)
      const value = { dataUrl, name: file.name }
      if (!writeJSON(STORAGE_KEYS.studioRef, value, globalThis.sessionStorage)) {
        setRefError('Image is too large to keep. Please try a smaller photo.')
        return
      }
      setRef(value)
    } catch (err) {
      setRefError(err.message || 'Could not read that image.')
    } finally {
      setRefBusy(false)
    }
  }
  const removeReference = () => {
    writeJSON(STORAGE_KEYS.studioRef, null, globalThis.sessionStorage)
    setRef(null)
  }

  const submit = () => {
    for (let s = 0; s < 4; s += 1) {
      const e = validateStudioStep(s, draft, product)
      if (Object.keys(e).length) {
        setErrors(e)
        goTo(s)
        return
      }
    }
    if (!agree) {
      setErrors({ agree: 'Please confirm you understand the price is an estimate.' })
      return
    }
    navigate('/checkout?mode=custom')
  }

  if (loading) return <PageLoader label="Opening the Studio…" />

  const occasionLabel = occasions.find((o) => o.id === draft.occasion)?.label
  const sizeLabel = product?.sizes?.find((s) => s.id === draft.sizeId)?.label
  const pickerList = customizable.filter((p) => !cat || p.categoryId === cat)

  return (
    <div className="container-x pb-28 pt-10 lg:pb-16">
      <header className="mb-8 max-w-3xl">
        <p className="eyebrow mb-3">Customisation Studio</p>
        <h1 className="display text-5xl sm:text-7xl">Design it <span className="accent text-terracotta-dark">your way</span></h1>
        <p className="mt-4 text-lg muted">Five quick steps. Your estimated price updates as you choose.</p>
      </header>

      <div ref={topRef} className="scroll-mt-28" />
      <StudioStepper steps={STEPS} current={draft.step} maxReached={draft.maxReached} onJump={goTo} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="min-w-0">
          {draft.step === 0 && (
            <section aria-labelledby="step-product">
              <h2 id="step-product" className="display text-3xl">1. Choose a piece</h2>
              <div className="scrollbar-none mt-5 flex gap-2 overflow-x-auto">
                {[{ id: '', name: 'All' }, ...categories.filter((c) => customizable.some((p) => p.categoryId === c.id))].map((c) => (
                  <button type="button" key={c.id || 'all'} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${cat === c.id ? 'bg-ink text-cream' : 'bg-white hover:bg-beige'}`}>{c.name}</button>
                ))}
              </div>
              {customizable.length === 0 ? (
                <EmptyState className="mt-6" title="No customisable pieces yet" description="The shop has not marked any products as customisable. Please check back soon or contact us." />
              ) : (
                <div id="productId" tabIndex={-1} className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3" role="radiogroup" aria-label="Customisable products">
                  {pickerList.map((p) => {
                    const on = draft.productId === p.id
                    return (
                      <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => selectProduct(p)} className={`group overflow-hidden rounded-[var(--radius-card)] border-2 bg-white text-left transition-colors ${on ? 'border-ink' : 'border-transparent hover:border-beige-dark'}`}>
                        <div className="aspect-square overflow-hidden bg-beige"><img src={productImage(p)} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" /></div>
                        <div className="p-3">
                          <p className="text-sm font-semibold leading-snug">{p.name}</p>
                          <p className="text-xs muted">From {formatPrice(priceRange(p, pricing).min)}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
              {errors.productId && <p className="mt-3 text-sm text-danger" role="alert">{errors.productId}</p>}
            </section>
          )}

          {draft.step === 1 && product && (
            <section aria-labelledby="step-colours" className="space-y-8">
              <h2 id="step-colours" className="display text-3xl">2. Colours & size</h2>
              <div id="colors" tabIndex={-1}>
                <ColorSwatches mode="multi" max={product.maxColors || 1} colors={product.colors || []} value={draft.colors} onChange={(colors) => set({ colors })} label={`Colours (up to ${product.maxColors || 1})`} />
                <p className="mt-2 text-xs muted">
                  {product.includedColors || 1} colour{(product.includedColors || 1) > 1 ? 's' : ''} included. Each extra colour adds {formatPrice(pricing.extraColorFee)}.
                </p>
                {errors.colors && <p className="mt-2 text-sm text-danger" role="alert">{errors.colors}</p>}
              </div>
              <div id="sizeId" tabIndex={-1}>
                <SizeSelector sizes={product.sizes} value={draft.sizeId} onChange={(sizeId) => set({ sizeId })} priceFor={(s) => formatPrice(estimatePrice(product, { ...draft, sizeId: s.id, qty: 1, text: '' }, pricing).unitPrice)} />
                {errors.sizeId && <p className="mt-2 text-sm text-danger" role="alert">{errors.sizeId}</p>}
              </div>
              {product.materials?.length > 1 && (
                <Select
                  id="material"
                  label="Material"
                  value={draft.material}
                  onChange={(e) => set({ material: e.target.value })}
                  options={product.materials.map((m) => ({ value: m, label: pricing.materialSurcharge?.[m] ? `${m} (+${formatPrice(pricing.materialSurcharge[m])})` : m }))}
                />
              )}
            </section>
          )}

          {draft.step === 2 && product && (
            <section aria-labelledby="step-qty" className="space-y-8">
              <h2 id="step-qty" className="display text-3xl">3. Quantity & occasion</h2>
              <div>
                <p className="mb-3 text-sm font-semibold">Quantity</p>
                <QuantityStepper id="qty" value={draft.qty} onChange={(qty) => set({ qty })} max={product.maxQty || 50} />
                {pricing.qtyTiers?.length > 0 && (
                  <p className="mt-2 text-xs muted">Bulk savings: {pricing.qtyTiers.map((t) => `${t.percent}% off ${t.minQty}+`).join(' · ')}</p>
                )}
                {errors.qty && <p className="mt-2 text-sm text-danger" role="alert">{errors.qty}</p>}
              </div>
              <div id="occasion" tabIndex={-1}>
                <ChipGroup id="occasion-group" label="What's the occasion?" options={occasions} value={draft.occasion} onChange={(occasion) => set({ occasion })} />
                {errors.occasion && <p className="mt-2 text-sm text-danger" role="alert">{errors.occasion}</p>}
              </div>
            </section>
          )}

          {draft.step === 3 && product && (
            <section aria-labelledby="step-personal" className="space-y-7">
              <h2 id="step-personal" className="display text-3xl">4. Personalise</h2>
              {product.personalization?.enabled ? (
                <Input
                  id="text"
                  label="Name or text"
                  placeholder="e.g. AYESHA"
                  value={draft.text}
                  maxLength={product.personalization.maxChars + 5}
                  onChange={(e) => set({ text: e.target.value })}
                  error={errors.text}
                  hint={`First ${pricing.personalization.freeChars} characters for ${formatPrice(pricing.personalization.flat)}, then ${formatPrice(pricing.personalization.perChar)} per character.`}
                  aside={<span className={`text-xs ${draft.text.trim().length > product.personalization.maxChars ? 'text-danger' : 'muted'}`}>{draft.text.trim().length}/{product.personalization.maxChars}</span>}
                />
              ) : (
                <Notice>This piece doesn't take a name or text, but you can describe any changes below.</Notice>
              )}
              <div>
                <p className="mb-2 text-sm font-semibold">Reference image <span className="font-normal muted">(optional)</span></p>
                <ImageUploader id="reference" label="Upload a reference photo" preview={ref?.dataUrl} onSelect={pickReference} onRemove={removeReference} busy={refBusy} error={refError} />
              </div>
              <Textarea
                id="instructions"
                label="Special instructions"
                placeholder="Anything we should know? e.g. ‘Please add a small heart’, or a delivery date you need it by."
                value={draft.instructions}
                onChange={(e) => set({ instructions: e.target.value })}
                error={errors.instructions}
                aside={<span className="text-xs muted">{draft.instructions.length}/500</span>}
              />
            </section>
          )}

          {draft.step === 4 && product && (
            <section aria-labelledby="step-review">
              <h2 id="step-review" className="display text-3xl">5. Review your design</h2>
              <dl className="mt-6 divide-y divide-beige rounded-[var(--radius-card)] bg-white">
                {[
                  ['Piece', product.name, 0],
                  ['Colours', draft.colors.join(', '), 1],
                  ['Size', sizeLabel || 'One size', 1],
                  product.materials?.length > 1 && ['Material', draft.material, 1],
                  ['Quantity', draft.qty, 2],
                  ['Occasion', occasionLabel, 2],
                  ['Personalisation', draft.text.trim() ? `“${draft.text.trim()}”` : 'None', 3],
                  ['Reference image', ref ? 'Added' : 'None', 3],
                  ['Instructions', draft.instructions.trim() || 'None', 3],
                ]
                  .filter(Boolean)
                  .map(([k, v, step]) => (
                    <div key={k} className="flex items-start justify-between gap-4 px-5 py-3.5">
                      <dt className="text-sm muted">{k}</dt>
                      <dd className="flex min-w-0 items-start gap-3 text-right text-sm font-semibold">
                        <span className="break-words">{v}</span>
                        <button type="button" onClick={() => goTo(step)} className="shrink-0 rounded-full p-1 text-terracotta-dark hover:bg-beige" aria-label={`Edit ${k.toLowerCase()}`}><Pencil className="size-3.5" /></button>
                      </dd>
                    </div>
                  ))}
              </dl>
              <div className="mt-6 rounded-[var(--radius-card)] bg-white p-5 lg:hidden">
                <PriceBreakdown est={est} />
                <p className="mt-3 flex justify-between border-t border-beige pt-3 font-semibold"><span>Estimated total</span><span>{formatPrice(est.total)}</span></p>
                <p className="mt-1 text-sm muted">Estimated delivery {formatRange(delivery.from, delivery.to)}</p>
              </div>
              <Notice className="mt-6" tone="warn">
                <strong>Estimated price.</strong> Custom orders may require a final price confirmation by Rang-o-Dastakari. We will message you on WhatsApp before we start. Nothing is charged online; you pay cash on delivery.
              </Notice>
              <Checkbox className="mt-5" id="agree" label="I understand the price is an estimate and will be confirmed before work begins." checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors({}) }} error={errors.agree} />
            </section>
          )}

          <div className="mt-10 flex items-center justify-between gap-3 border-t border-beige-dark pt-6">
            <Button variant="ghost" icon={ArrowLeft} onClick={() => goTo(Math.max(0, draft.step - 1))} disabled={draft.step === 0}>Back</Button>
            {draft.step < STEPS.length - 1 ? (
              <Button iconRight={ArrowRight} onClick={next} aria-label={`Next: ${STEPS[draft.step + 1]}`}><span className="sm:hidden">Next</span><span className="max-sm:hidden">Next: {STEPS[draft.step + 1]}</span></Button>
            ) : (
              <Button iconRight={ArrowRight} onClick={submit} size="lg" aria-label="Continue to delivery details"><span className="sm:hidden">Continue</span><span className="max-sm:hidden">Continue to delivery details</span></Button>
            )}
          </div>
        </div>

        <aside className="hidden lg:block" aria-label="Price estimate">
          <div className="sticky top-24"><PricePanel product={product} draft={draft} est={est} delivery={delivery} /></div>
        </aside>
      </div>

      {product && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-beige-dark bg-cream/95 px-5 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setSheetOpen(true)} className="flex w-full items-center justify-between" aria-label="Show price breakdown">
            <span className="text-left">
              <span className="block text-xs muted">Estimated total</span>
              <span className="display text-2xl">{formatPrice(est.total)}</span>
            </span>
            <span className="flex items-center gap-1 text-sm font-semibold">Details <ChevronUp className="size-4" /></span>
          </button>
        </div>
      )}
      <Modal open={sheetOpen} onClose={() => setSheetOpen(false)} title="Your estimate">
        {product && <PricePanel product={product} draft={draft} est={est} delivery={delivery} />}
      </Modal>
    </div>
  )
}

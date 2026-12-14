import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Save, Mail } from 'lucide-react'
import { AdminHeader, Panel } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { Input, Textarea, Select, Toggle } from '../../components/ui/Field'
import { Tabs } from '../../components/ui/Tabs'
import { PageLoader, Notice } from '../../components/ui/Feedback'
import { PriceBreakdown } from '../../components/customization/PricePanel'
import { useSettings } from '../../context/SettingsContext'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { saveSettings } from '../../services/settingsService'
import { sendTestOrderAlert } from '../../services/orderAlertService'
import { estimatePrice } from '../../utils/pricing'
import { formatPrice } from '../../utils/format'
import { normalizePhone } from '../../utils/whatsapp'
import { slugify } from '../../utils/slug'
import { advanceMethods } from '../../utils/payment'
import { EMAIL_RE, PHONE_RE, friendlyFirebaseError } from '../../utils/validation'
import { COMPLEXITY_OPTIONS } from '../../utils/constants'

const n = (v) => Number(v)
const isUrl = (v) => !v || /^https?:\/\/\S+\.\S+/.test(v)
const errText = (e) => e && <p className="mt-2 text-sm text-danger" role="alert">{e}</p>

function useSaver() {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const save = async (name, data, title) => {
    setSaving(true)
    try {
      await saveSettings(name, data)
      toast({ title, description: 'Changes are live on the site.' })
      return true
    } catch (err) {
      toast({ title: 'Could not save', description: friendlyFirebaseError(err), tone: 'error' })
      return false
    } finally {
      setSaving(false)
    }
  }
  return { saving, save }
}

// ---------------- Store ----------------
function StoreForm({ store }) {
  const { saving, save } = useSaver()
  const [f, setF] = useState(() => ({ ...store, socials: { ...store.socials }, announcement: (store.announcement || []).join('\n') }))
  const [errors, setErrors] = useState({})
  const set = (patch) => setF((x) => ({ ...x, ...patch }))

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!f.name.trim()) errs.name = 'Store name is required.'
    if (f.whatsapp && !PHONE_RE.test(f.whatsapp.replace(/[\s-]/g, ''))) errs.whatsapp = 'Enter a mobile number, e.g. 03001234567 or +923001234567.'
    if (f.phone && !PHONE_RE.test(f.phone.replace(/[\s-]/g, ''))) errs.phone = 'Enter a valid phone number.'
    if (f.email && !EMAIL_RE.test(f.email.trim())) errs.email = 'Enter a valid email address.'
    ;['instagram', 'facebook', 'tiktok'].forEach((k) => { if (!isUrl(f.socials[k])) errs[k] = 'Paste the full link, starting with https://' })
    if (!(n(f.shippingFee) >= 0)) errs.shippingFee = 'Enter 0 or more.'
    if (!(n(f.freeShippingOver) >= 0)) errs.freeShippingOver = 'Enter 0 or more (0 = never free).'
    setErrors(errs)
    if (Object.keys(errs).length) return
    await save('store', {
      name: f.name.trim(),
      tagline: (f.tagline || '').trim(),
      whatsapp: f.whatsapp ? normalizePhone(f.whatsapp) : '',
      email: (f.email || '').trim(),
      phone: (f.phone || '').trim(),
      address: (f.address || '').trim(),
      city: (f.city || '').trim(),
      hours: (f.hours || '').trim(),
      socials: { instagram: f.socials.instagram.trim(), facebook: f.socials.facebook.trim(), tiktok: f.socials.tiktok.trim() },
      shippingFee: Math.round(n(f.shippingFee)),
      freeShippingOver: Math.round(n(f.freeShippingOver)),
      currency: 'PKR',
      announcement: f.announcement.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 6),
    }, 'Store details saved')
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Panel title="Contact details">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input id="s-name" label="Store name" required value={f.name} error={errors.name} onChange={(e) => set({ name: e.target.value })} />
          <Input id="s-tagline" label="Tagline" value={f.tagline} onChange={(e) => set({ tagline: e.target.value })} />
          <Input id="s-whatsapp" label="WhatsApp number" inputMode="tel" placeholder="03001234567" hint="Customers message this number. Used for order confirmations." value={f.whatsapp} error={errors.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
          <Input id="s-phone" label="Phone (optional)" inputMode="tel" value={f.phone} error={errors.phone} onChange={(e) => set({ phone: e.target.value })} />
          <Input id="s-email" type="email" label="Email" value={f.email} error={errors.email} onChange={(e) => set({ email: e.target.value })} />
          <Input id="s-hours" label="Working hours" value={f.hours} onChange={(e) => set({ hours: e.target.value })} />
          <Input id="s-city" label="City" value={f.city} onChange={(e) => set({ city: e.target.value })} />
          <Input id="s-address" label="Studio address (optional)" value={f.address} onChange={(e) => set({ address: e.target.value })} />
        </div>
      </Panel>
      <Panel title="Social links">
        <div className="grid gap-5 sm:grid-cols-3">
          {['instagram', 'facebook', 'tiktok'].map((k) => (
            <Input key={k} id={`s-${k}`} label={k[0].toUpperCase() + k.slice(1)} placeholder={`https://${k}.com/yourpage`} value={f.socials[k]} error={errors[k]} onChange={(e) => set({ socials: { ...f.socials, [k]: e.target.value } })} />
          ))}
        </div>
      </Panel>
      <Panel title="Delivery & announcement bar">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input id="s-ship" type="number" min="0" label="Delivery fee (Rs)" value={f.shippingFee} error={errors.shippingFee} onChange={(e) => set({ shippingFee: e.target.value })} />
          <Input id="s-free" type="number" min="0" label="Free delivery over (Rs)" hint="0 = always charge delivery" value={f.freeShippingOver} error={errors.freeShippingOver} onChange={(e) => set({ freeShippingOver: e.target.value })} />
          <Textarea id="s-ann" className="sm:col-span-2" rows={4} label="Announcement messages" hint="One message per line (up to 6). They rotate in the bar at the top of the site." value={f.announcement} onChange={(e) => set({ announcement: e.target.value })} />
        </div>
      </Panel>
      <div className="flex justify-end"><Button type="submit" icon={Save} loading={saving}>Save store details</Button></div>
    </form>
  )
}

// ---------------- Pricing ----------------
const toPricingForm = (p) => ({
  complexity: { ...p.complexity },
  materials: Object.entries(p.materialSurcharge || {}).map(([name, fee]) => ({ name, fee })),
  extraColorFee: p.extraColorFee,
  personalization: { ...p.personalization },
  qtyTiers: (p.qtyTiers || []).map((t) => ({ ...t })),
  roundTo: p.roundTo,
  customExtraDays: p.customExtraDays,
  unitsPerExtraDay: p.unitsPerExtraDay,
  shippingDays: { ...p.shippingDays },
  readyDispatchDays: { ...p.readyDispatchDays },
})

const fromPricingForm = (f) => ({
  complexity: Object.fromEntries(Object.entries(f.complexity).map(([k, v]) => [k, n(v)])),
  materialSurcharge: Object.fromEntries(f.materials.map((m) => [m.name.trim(), Math.round(n(m.fee))])),
  extraColorFee: Math.round(n(f.extraColorFee)),
  personalization: { flat: Math.round(n(f.personalization.flat)), freeChars: n(f.personalization.freeChars), perChar: Math.round(n(f.personalization.perChar)) },
  qtyTiers: f.qtyTiers.map((t) => ({ minQty: n(t.minQty), percent: n(t.percent) })).sort((a, b) => a.minQty - b.minQty),
  roundTo: n(f.roundTo),
  customExtraDays: n(f.customExtraDays),
  unitsPerExtraDay: n(f.unitsPerExtraDay),
  shippingDays: { min: n(f.shippingDays.min), max: n(f.shippingDays.max) },
  readyDispatchDays: { min: n(f.readyDispatchDays.min), max: n(f.readyDispatchDays.max) },
})

function validatePricing(f) {
  const e = {}
  if (Object.values(f.complexity).some((v) => !(n(v) > 0 && n(v) <= 5))) e.complexity = 'Multipliers must be between 0 and 5.'
  if (f.materials.some((m) => !m.name.trim() || !(n(m.fee) >= 0))) e.materials = 'Every material needs a name and a surcharge of 0 or more.'
  if (new Set(f.materials.map((m) => m.name.trim().toLowerCase())).size !== f.materials.length) e.materials = 'Material names must be unique.'
  if (!(n(f.extraColorFee) >= 0)) e.extraColorFee = 'Enter 0 or more.'
  const p = f.personalization
  if (![p.flat, p.freeChars, p.perChar].every((v) => n(v) >= 0 && v !== '')) e.personalization = 'Personalisation values must be 0 or more.'
  if (f.qtyTiers.some((t) => !(Number.isInteger(n(t.minQty)) && n(t.minQty) >= 2) || !(n(t.percent) > 0 && n(t.percent) <= 50))) e.qtyTiers = 'Tiers need a quantity of 2+ and a discount of 1–50%.'
  if (new Set(f.qtyTiers.map((t) => n(t.minQty))).size !== f.qtyTiers.length) e.qtyTiers = 'Each tier needs a different quantity.'
  if (![1, 5, 10, 50, 100].includes(n(f.roundTo))) e.roundTo = 'Choose a rounding step.'
  if (!(n(f.customExtraDays) >= 0) || !(n(f.unitsPerExtraDay) >= 1)) e.days = 'Extra days must be 0+, units per extra day 1+.'
  ;['shippingDays', 'readyDispatchDays'].forEach((k) => { if (!(n(f[k].min) >= 0 && n(f[k].max) >= n(f[k].min))) e[k] = 'Max must be at least min.' })
  return e
}

function TestCalculator({ rules }) {
  const { products } = useCatalog()
  const [productId, setProductId] = useState(products[0]?.id || '')
  const product = products.find((p) => p.id === productId)
  const [sel, setSel] = useState({ sizeId: '', material: '', colors: 1, text: '', qty: 1 })
  useEffect(() => { setSel((s) => ({ ...s, sizeId: product?.sizes?.[0]?.id || '', material: product?.materials?.[0] || '' })) }, [product])
  if (!products.length) return <p className="text-sm muted">Add a product to try the calculator.</p>
  const est = product ? estimatePrice(product, { ...sel, colors: Array.from({ length: n(sel.colors) || 1 }) }, rules) : null
  return (
    <div className="space-y-4">
      <Select id="t-product" label="Product" value={productId} onChange={(e) => setProductId(e.target.value)} options={products.map((p) => ({ value: p.id, label: p.name }))} />
      {product && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Select id="t-size" label="Size" value={sel.sizeId} onChange={(e) => setSel({ ...sel, sizeId: e.target.value })} options={(product.sizes || []).map((s) => ({ value: s.id, label: s.label }))} />
            <Select id="t-mat" label="Material" value={sel.material} onChange={(e) => setSel({ ...sel, material: e.target.value })} options={product.materials || []} />
            <Input id="t-colors" type="number" min="1" max={product.maxColors || 6} label="Colours" value={sel.colors} onChange={(e) => setSel({ ...sel, colors: e.target.value })} />
            <Input id="t-qty" type="number" min="1" label="Quantity" value={sel.qty} onChange={(e) => setSel({ ...sel, qty: e.target.value })} />
          </div>
          {product.personalization?.enabled && <Input id="t-text" label="Name / text" maxLength={product.personalization.maxChars} value={sel.text} onChange={(e) => setSel({ ...sel, text: e.target.value })} />}
          <div className="rounded-2xl bg-cream p-4"><PriceBreakdown est={est} /><p className="mt-3 flex justify-between border-t border-cream pt-3 font-semibold"><span>Estimated total</span><span>{formatPrice(est.total)}</span></p></div>
        </>
      )}
    </div>
  )
}

function PricingForm({ pricing }) {
  const { saving, save } = useSaver()
  const [f, setF] = useState(() => toPricingForm(pricing))
  const [errors, setErrors] = useState({})
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const draftRules = useMemo(() => fromPricingForm(f), [f])

  const submit = async (e) => {
    e.preventDefault()
    const errs = validatePricing(f)
    setErrors(errs)
    if (Object.keys(errs).length) return
    await save('pricing', draftRules, 'Pricing rules saved')
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <Notice>These rules power the Smart Price Estimator, the Studio and the bag. Estimates are always shown to customers as estimates. You confirm the final price when you accept each order.</Notice>
        <Panel title="Complexity multipliers">
          <div className="grid grid-cols-3 gap-4">
            {COMPLEXITY_OPTIONS.map((c) => (
              <Input key={c.id} id={`cx-${c.id}`} type="number" step="0.05" min="0.1" label={c.label} value={f.complexity[c.id] ?? 1} onChange={(e) => set({ complexity: { ...f.complexity, [c.id]: e.target.value } })} />
            ))}
          </div>
          {errText(errors.complexity)}
        </Panel>
        <Panel title="Materials & surcharges">
          <div className="space-y-2">
            {f.materials.map((m, i) => (
              <div key={i} className="grid grid-cols-[1fr_140px_auto] gap-2">
                <input className="input-base" aria-label={`Material ${i + 1} name`} value={m.name} onChange={(e) => set({ materials: f.materials.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
                <input className="input-base" type="number" min="0" aria-label={`Material ${i + 1} surcharge in rupees`} value={m.fee} onChange={(e) => set({ materials: f.materials.map((x, k) => (k === i ? { ...x, fee: e.target.value } : x)) })} />
                <button type="button" onClick={() => set({ materials: f.materials.filter((_, k) => k !== i) })} className="rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label={`Remove ${m.name || 'material'}`}><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs muted">Surcharge in Rs added per piece. The name must match what you type in a product’s materials.</p>
          <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-2" onClick={() => set({ materials: [...f.materials, { name: '', fee: 0 }] })}>Add material</Button>
          {errText(errors.materials)}
        </Panel>
        <Panel title="Colours & personalisation">
          <div className="grid gap-4 sm:grid-cols-4">
            <Input id="p-color" type="number" min="0" label="Extra colour (Rs)" value={f.extraColorFee} error={errors.extraColorFee} onChange={(e) => set({ extraColorFee: e.target.value })} />
            <Input id="p-flat" type="number" min="0" label="Name flat fee (Rs)" value={f.personalization.flat} onChange={(e) => set({ personalization: { ...f.personalization, flat: e.target.value } })} />
            <Input id="p-free" type="number" min="0" label="Free characters" value={f.personalization.freeChars} onChange={(e) => set({ personalization: { ...f.personalization, freeChars: e.target.value } })} />
            <Input id="p-per" type="number" min="0" label="Per extra char (Rs)" value={f.personalization.perChar} onChange={(e) => set({ personalization: { ...f.personalization, perChar: e.target.value } })} />
          </div>
          {errText(errors.personalization)}
        </Panel>
        <Panel title="Quantity discounts">
          <div className="space-y-2">
            {f.qtyTiers.map((t, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span>From</span>
                <input className="input-base !w-24" type="number" min="2" aria-label={`Tier ${i + 1} minimum quantity`} value={t.minQty} onChange={(e) => set({ qtyTiers: f.qtyTiers.map((x, k) => (k === i ? { ...x, minQty: e.target.value } : x)) })} />
                <span>pieces,</span>
                <input className="input-base !w-24" type="number" min="1" max="50" aria-label={`Tier ${i + 1} discount percent`} value={t.percent} onChange={(e) => set({ qtyTiers: f.qtyTiers.map((x, k) => (k === i ? { ...x, percent: e.target.value } : x)) })} />
                <span>% off</span>
                <button type="button" onClick={() => set({ qtyTiers: f.qtyTiers.filter((_, k) => k !== i) })} className="ml-auto rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label={`Remove tier ${i + 1}`}><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
          <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-2" onClick={() => set({ qtyTiers: [...f.qtyTiers, { minQty: '', percent: '' }] })}>Add tier</Button>
          {errText(errors.qtyTiers)}
        </Panel>
        <Panel title="Rounding & delivery times">
          <div className="grid gap-4 sm:grid-cols-3">
            <Select id="p-round" label="Round totals to" value={String(f.roundTo)} error={errors.roundTo} onChange={(e) => set({ roundTo: e.target.value })} options={['1', '5', '10', '50', '100'].map((v) => ({ value: v, label: `Rs ${v}` }))} />
            <Input id="p-extra" type="number" min="0" label="Extra days for custom" value={f.customExtraDays} onChange={(e) => set({ customExtraDays: e.target.value })} />
            <Input id="p-units" type="number" min="1" label="+1 day per … units" value={f.unitsPerExtraDay} onChange={(e) => set({ unitsPerExtraDay: e.target.value })} />
            <Input id="p-ship-min" type="number" min="0" label="Courier days (min)" value={f.shippingDays.min} error={errors.shippingDays} onChange={(e) => set({ shippingDays: { ...f.shippingDays, min: e.target.value } })} />
            <Input id="p-ship-max" type="number" min="0" label="Courier days (max)" value={f.shippingDays.max} onChange={(e) => set({ shippingDays: { ...f.shippingDays, max: e.target.value } })} />
            <span className="hidden sm:block" />
            <Input id="p-ready-min" type="number" min="0" label="Ready-made dispatch (min)" value={f.readyDispatchDays.min} error={errors.readyDispatchDays} onChange={(e) => set({ readyDispatchDays: { ...f.readyDispatchDays, min: e.target.value } })} />
            <Input id="p-ready-max" type="number" min="0" label="Ready-made dispatch (max)" value={f.readyDispatchDays.max} onChange={(e) => set({ readyDispatchDays: { ...f.readyDispatchDays, max: e.target.value } })} />
          </div>
          {errText(errors.days)}
        </Panel>
        <div className="flex justify-end"><Button type="submit" icon={Save} loading={saving}>Save pricing rules</Button></div>
      </div>
      <div>
        <Panel title="Try your rules" className="xl:sticky xl:top-24">
          <p className="mb-4 text-sm muted">Updates as you type, before saving.</p>
          <TestCalculator rules={draftRules} />
        </Panel>
      </div>
    </form>
  )
}

// ---------------- Occasions ----------------
function OccasionsForm({ occasions, savedIds }) {
  const { saving, save } = useSaver()
  const [list, setList] = useState(() => occasions.map((o) => ({ ...o })))
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const clean = list.map((o) => ({ id: o.id || slugify(o.label), label: o.label.trim(), blurb: (o.blurb || '').trim() }))
    if (!clean.length) return setError('Keep at least one occasion.')
    if (clean.some((o) => !o.label || !o.id)) return setError('Every occasion needs a name.')
    if (new Set(clean.map((o) => o.id)).size !== clean.length) return setError('Two occasions have the same name.')
    setError('')
    if (await save('catalog', { occasions: clean }, 'Occasions saved')) setList(clean)
  }

  return (
    <form onSubmit={submit} noValidate>
      <Panel title="Gift Finder occasions">
        <p className="mb-4 text-sm muted">Shown in the Gift Finder and the Studio. Tag products with occasions on the product form.</p>
        <div className="space-y-3">
          {list.map((o, i) => (
            <div key={i} className="grid gap-2 rounded-2xl bg-cream p-3 sm:grid-cols-[200px_1fr_auto]">
              <input className="input-base" placeholder="Name" aria-label={`Occasion ${i + 1} name`} value={o.label} onChange={(e) => setList(list.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
              <input className="input-base" placeholder="Short description" aria-label={`Occasion ${i + 1} description`} value={o.blurb} onChange={(e) => setList(list.map((x, k) => (k === i ? { ...x, blurb: e.target.value } : x)))} />
              <button type="button" onClick={() => setList(list.filter((_, k) => k !== i))} className="justify-self-end rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label={`Remove ${o.label || 'occasion'}`}><Trash2 className="size-4" /></button>
              {o.id && savedIds.has(o.id) && <p className="text-xs muted sm:col-span-3">Link: /gifts/{o.id}</p>}
            </div>
          ))}
        </div>
        <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-3" onClick={() => setList([...list, { id: '', label: '', blurb: '' }])}>Add occasion</Button>
        {errText(error)}
      </Panel>
      <div className="mt-6 flex justify-end"><Button type="submit" icon={Save} loading={saving}>Save occasions</Button></div>
    </form>
  )
}

const ALERT_MESSAGES = {
  'not-configured': 'Email alerts are not set up yet. Add RESEND_API_KEY and ORDER_ALERT_EMAIL in Vercel (see the steps above), then redeploy.',
  'email-failed': 'The email service refused the message.',
  'not-owner': 'Only the owner account can send a test email.',
  'signed-out': 'Please log in again and try once more.',
  'no-server': 'The alert service was not found. It works on the live Vercel site, not on a local copy.',
  local: 'This is the local test copy. Test emails work on the live site.',
  network: 'Could not reach the website. Check your internet and try again.',
}

// ---------------- Payments ----------------
/**
 * How customers pay. There is no payment gateway: customers pay into these accounts from their own
 * Easypaisa or banking app and type the transaction ID; the owner checks it before confirming.
 */
function PaymentsForm({ payments }) {
  const { saving, save } = useSaver()
  const [f, setF] = useState(() => ({ ...payments, easypaisa: { ...payments.easypaisa }, bank: { ...payments.bank } }))
  const [errors, setErrors] = useState({})
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const methods = advanceMethods(f)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    const pct = n(f.advancePercent)
    if (!Number.isInteger(pct) || pct < 0 || pct > 100) errs.advancePercent = 'Enter a whole number from 0 to 100.'
    if (f.easypaisa.number && !PHONE_RE.test(f.easypaisa.number.replace(/[\s-]/g, ''))) errs.easypaisa = 'Enter the Easypaisa mobile number, e.g. 03001234567.'
    if (f.easypaisa.number && !f.easypaisa.title.trim()) errs.easypaisaTitle = 'Add the account title customers will see in their app.'
    if (f.bank.account && (!f.bank.bankName.trim() || !f.bank.title.trim())) errs.bank = 'Add the bank name and account title too.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    await save('payments', {
      advancePercent: pct,
      allowCod: !!f.allowCod,
      easypaisa: { title: f.easypaisa.title.trim(), number: f.easypaisa.number.replace(/[\s-]/g, '') },
      bank: { bankName: f.bank.bankName.trim(), title: f.bank.title.trim(), account: f.bank.account.trim() },
    }, 'Payment settings saved')
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Notice tone="info">
        No payment gateway is connected, so the website never takes money itself. Customers pay into the accounts below from their own
        Easypaisa or banking app and type the transaction ID on their order page. Check it in your app before you mark the advance as received.
      </Notice>
      <Panel title="Advance payment">
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Input id="p-pct" type="number" min="0" max="100" step="1" label="Advance (% of the confirmed price)" hint="Customers pay this before you start, and the rest on delivery. 0 = no advance." value={f.advancePercent} error={errors.advancePercent} onChange={(e) => set({ advancePercent: e.target.value })} />
          <div className="sm:pt-6">
            <Toggle id="p-cod" label="Also allow full cash on delivery" description="Customers can choose to pay everything when it arrives." checked={f.allowCod} onChange={(v) => set({ allowCod: v })} />
          </div>
        </div>
        {n(f.advancePercent) > 0 && methods.length === 0 && (
          <p className="mt-4 text-sm text-status-amber-ink">Add an Easypaisa number or a bank account below, otherwise customers only see cash on delivery.</p>
        )}
      </Panel>
      <Panel title="Easypaisa">
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Input id="p-ep-title" label="Account title" placeholder="As shown in Easypaisa" value={f.easypaisa.title} error={errors.easypaisaTitle} onChange={(e) => set({ easypaisa: { ...f.easypaisa, title: e.target.value } })} />
          <Input id="p-ep-number" label="Easypaisa number" inputMode="tel" placeholder="03001234567" value={f.easypaisa.number} error={errors.easypaisa} onChange={(e) => set({ easypaisa: { ...f.easypaisa, number: e.target.value } })} />
        </div>
      </Panel>
      <Panel title="Bank transfer">
        <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
          <Input id="p-bank" label="Bank name" placeholder="e.g. Meezan Bank" value={f.bank.bankName} error={errors.bank} onChange={(e) => set({ bank: { ...f.bank, bankName: e.target.value } })} />
          <Input id="p-bank-title" label="Account title" value={f.bank.title} onChange={(e) => set({ bank: { ...f.bank, title: e.target.value } })} />
          <Input id="p-bank-acc" className="sm:col-span-2" label="Account number or IBAN" placeholder="PK36 MEZN 0000 0000 0000 0000" value={f.bank.account} onChange={(e) => set({ bank: { ...f.bank, account: e.target.value } })} />
        </div>
      </Panel>
      <div className="flex justify-end"><Button type="submit" icon={Save} loading={saving}>Save payment settings</Button></div>
    </form>
  )
}

/** Owner: how new-order emails are set up, and a button that sends a real test email. */
function OrderAlerts() {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const test = async () => {
    setBusy(true)
    setResult(await sendTestOrderAlert())
    setBusy(false)
  }
  return (
    <Panel title="Email me when an order arrives">
      <div className="max-w-2xl space-y-4 text-sm">
        <p className="text-muted">
          Each new order is emailed to you with the customer, items, estimated total and a link to open it. Turn on notifications
          for your email app (for example Gmail) on your phone to get an alert the moment it arrives.
        </p>
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Create a free account at resend.com with the email address that should receive the alerts.</li>
          <li>In Resend, open API Keys and create a key.</li>
          <li>In Vercel, open your project, then Settings, Environment Variables. Add <code className="rounded bg-cream px-1">RESEND_API_KEY</code> (the key, marked Sensitive) and <code className="rounded bg-cream px-1">ORDER_ALERT_EMAIL</code> (that same email address).</li>
          <li>Redeploy the site, then press the button below.</li>
        </ol>
        <Button variant="secondary" icon={Mail} loading={busy} onClick={test}>Send a test email</Button>
        {result && (
          result.ok
            ? <Notice tone="success">Test email sent. Check your inbox, and the spam folder the first time (mark it “Not spam”).</Notice>
            : <Notice tone="warn">{ALERT_MESSAGES[result.reason] || 'The test email could not be sent.'}{result.detail ? ` (${result.detail})` : ''}</Notice>
        )}
      </div>
    </Panel>
  )
}

export default function Settings() {
  useDocumentTitle('Settings')
  const { store, pricing, occasions, payments, loading } = useSettings()
  const [tab, setTab] = useState('store')
  if (loading) return <PageLoader />
  return (
    <div>
      <AdminHeader title="Settings" description="Store details, payments, pricing rules, occasions and order alerts. Changes go live as soon as you save." />
      <Tabs className="mb-6" value={tab} onChange={setTab} tabs={[{ id: 'store', label: 'Store' }, { id: 'payments', label: 'Payments' }, { id: 'pricing', label: 'Pricing rules' }, { id: 'occasions', label: 'Occasions' }, { id: 'alerts', label: 'Order alerts' }]} />
      {tab === 'store' && <StoreForm store={store} />}
      {tab === 'payments' && <PaymentsForm payments={payments} />}
      {tab === 'pricing' && <PricingForm pricing={pricing} />}
      {tab === 'occasions' && <OccasionsForm occasions={occasions} savedIds={new Set(occasions.map((o) => o.id))} />}
      {tab === 'alerts' && <OrderAlerts />}
    </div>
  )
}

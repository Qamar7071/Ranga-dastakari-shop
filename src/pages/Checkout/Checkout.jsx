import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Timestamp } from 'firebase/firestore'
import { Lock, Truck, Wallet, AlertCircle, Sparkles } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input, Textarea, Select, Checkbox } from '../../components/ui/Field'
import { EmptyState, PageLoader, Notice } from '../../components/ui/Feedback'
import { CouponField, useCoupon } from '../Bag/CouponField'
import { loadStudioDraft, loadStudioRef, clearStudio, validateStudioStep } from '../Customize/Customize'
import { useAuth } from '../../context/AuthContext'
import { useBag } from '../../context/BagContext'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useForm } from '../../hooks/useForm'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { resolveBag, latestDelivery } from '../../utils/bag'
import { estimatePrice, shippingFor } from '../../utils/pricing'
import { productImage } from '../../utils/product'
import { formatPrice, formatRange } from '../../utils/format'
import { makeOrderCode } from '../../utils/slug'
import { dataUrlToBlob, shrinkToDataUrl } from '../../utils/imageCompress'
import { PROVINCES } from '../../utils/constants'
import { newOrderId, createOrder } from '../../services/orderService'
import { notifyOwnerOfOrder } from '../../services/orderAlertService'
import { uploadImage } from '../../services/storageService'
import { updateUserProfile } from '../../services/userService'
import { checkoutPlans, advanceMethods, advanceVia, percentOf, METHOD_LABELS } from '../../utils/payment'


const schema = {
  name: [rules.required('Please enter the receiver’s name.'), rules.max(80)],
  phone: [rules.required('A phone number is needed for delivery.'), rules.phone()],
  line1: [rules.required('Please enter the delivery address.'), rules.min(8, 'Please enter the full address.'), rules.max(200)],
  city: [rules.required('Please enter your city.'), rules.max(60)],
  province: [rules.required('Please choose a province.')],
  postalCode: [rules.max(10)],
  notes: [rules.max(300)],
}

/**
 * Upload the reference photo to Storage. If Storage is not set up (or does not answer in time),
 * keep a small copy inside the order instead, so the order still goes through with the photo.
 */
async function uploadReference(dataUrl, path) {
  try {
    const blob = await dataUrlToBlob(dataUrl)
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('upload timed out')), 25_000))
    return await Promise.race([uploadImage(blob, path, { compress: false }), timeout])
  } catch (err) {
    console.warn('Reference photo upload failed, keeping a small copy in the order instead', err)
    return { url: await shrinkToDataUrl(dataUrl), path: '', inline: true }
  }
}

export default function Checkout() {
  useDocumentTitle('Checkout')
  const [params] = useSearchParams()
  const mode = params.get('mode') === 'custom' ? 'custom' : 'bag'
  const navigate = useNavigate()
  const { user, profile, profileLoaded } = useAuth()
  const bag = useBag()
  const { getById, loading } = useCatalog()
  const { pricing, store, payments } = useSettings()
  const { toast } = useToast()
  // Payment: the plans the owner offers (Admin > Settings > Payments). The first one is preselected.
  const plans = checkoutPlans(payments)
  const methods = advanceMethods(payments)
  const [planChoice, setPlanChoice] = useState(null)
  const [methodChoice, setMethodChoice] = useState(null)
  const plan = plans.includes(planChoice) ? planChoice : plans[0]
  const method = methods.includes(methodChoice) ? methodChoice : methods[0]
  const pct = payments.advancePercent
  const [saveProfile, setSaveProfile] = useState(true)
  const [stage, setStage] = useState('')
  const [customCoupon, setCustomCoupon] = useState('')
  const [draft] = useState(loadStudioDraft)
  const [ref] = useState(loadStudioRef)

  const form = useForm({ name: '', phone: '', line1: '', city: '', province: '', postalCode: '', notes: '' }, schema)

  useEffect(() => {
    if (!profileLoaded) return
    form.setValues((v) => ({
      ...v,
      name: v.name || profile?.name || user?.displayName || '',
      phone: v.phone || profile?.phone || '',
      line1: v.line1 || profile?.address?.line1 || '',
      city: v.city || profile?.address?.city || '',
      province: v.province || profile?.address?.province || '',
      postalCode: v.postalCode || profile?.address?.postalCode || '',
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoaded])

  const built = useMemo(() => {
    if (mode === 'bag') {
      const lines = resolveBag(bag.items, getById, pricing)
      return {
        problems: lines.filter((l) => l.problem).map((l) => `${l.name}: ${l.problem}`),
        products: lines.map((l) => l.product),
        items: lines.filter((l) => l.product).map((l) => ({
          productId: l.productId,
          name: l.product.name,
          image: productImage(l.product),
          sizeId: l.sizeId || null,
          sizeLabel: l.sizeLabel || '',
          colors: l.color ? [l.color] : [],
          material: l.product.materials?.[0] || '',
          qty: l.qty,
          unitPrice: l.line.unitPrice,
          lineTotal: l.line.total,
          customization: null,
        })),
      }
    }
    const product = getById(draft.productId)
    const problems = []
    if (!product) problems.push('Your design could not be found. Please start again in the Studio.')
    else {
      for (let s = 0; s < 4; s += 1) {
        const e = validateStudioStep(s, draft, product)
        if (Object.keys(e).length) problems.push(Object.values(e)[0])
      }
    }
    if (!product) return { problems, products: [], items: [] }
    const est = estimatePrice(product, draft, pricing)
    return {
      problems,
      products: [product],
      est,
      items: [{
        productId: product.id,
        name: product.name,
        image: productImage(product),
        sizeId: draft.sizeId || null,
        sizeLabel: product.sizes?.find((s) => s.id === draft.sizeId)?.label || '',
        colors: draft.colors,
        material: draft.material || product.materials?.[0] || '',
        qty: est.qty,
        unitPrice: est.unitPrice,
        lineTotal: est.total,
        customization: {
          occasion: draft.occasion,
          text: draft.text.trim(),
          instructions: draft.instructions.trim(),
          referenceImage: null,
        },
      }],
    }
  }, [mode, bag.items, getById, pricing, draft])

  const subtotal = built.items.reduce((n, i) => n + i.lineTotal, 0)
  const couponCode = mode === 'bag' ? bag.couponCode : customCoupon
  const coupon = useCoupon(couponCode, subtotal)
  const discount = coupon.error ? 0 : coupon.discount
  const shipping = built.items.length ? shippingFor(subtotal - discount, store) : 0
  const total = subtotal - discount + shipping
  const maxQty = Math.max(1, ...built.items.map((i) => i.qty))
  const delivery = latestDelivery(built.products, pricing, { qty: maxQty, customized: mode === 'custom' })

  const placeOrder = form.handleSubmit(async (values) => {
    if (built.problems.length) {
      toast({ title: 'Please fix the issues in your order first', tone: 'error' })
      return
    }
    try {
      const orderId = newOrderId()
      const items = built.items.map((i) => ({ ...i, customization: i.customization ? { ...i.customization } : null }))
      if (mode === 'custom' && ref?.dataUrl) {
        setStage('Uploading your reference image…')
        items[0].customization.referenceImage = await uploadReference(ref.dataUrl, `references/${user.uid}/${orderId}/reference`)
      }
      setStage('Placing your order…')
      const order = {
        orderCode: makeOrderCode(),
        userId: user.uid,
        customer: { name: values.name.trim(), email: user.email, phone: values.phone.trim() },
        type: mode === 'custom' ? 'custom' : 'ready',
        productIds: [...new Set(items.map((i) => i.productId))],
        items,
        pricing: {
          subtotal,
          discount,
          couponCode: discount > 0 ? couponCode : '',
          shippingFee: shipping,
          estimatedTotal: total,
          finalPrice: null,
          priceNote: '',
          currency: 'PKR',
          priceConfirmedAt: null,
        },
        delivery: {
          name: values.name.trim(),
          phone: values.phone.trim(),
          address: values.line1.trim(),
          city: values.city.trim(),
          province: values.province,
          postalCode: values.postalCode.trim(),
          notes: values.notes.trim(),
          estimatedFrom: delivery ? Timestamp.fromDate(delivery.from) : null,
          estimatedTo: delivery ? Timestamp.fromDate(delivery.to) : null,
          trackingNo: '',
        },
        payment: plan === 'advance'
          ? { plan: 'advance', method, advancePercent: pct, status: 'unpaid' }
          : { plan: 'cod', method: 'cod', advancePercent: 0, status: 'unpaid' },
      }
      await createOrder(orderId, order)
      notifyOwnerOfOrder(orderId) // email to the owner; never blocks or fails the order
      if (saveProfile) {
        updateUserProfile(
          user.uid,
          { name: profile?.name || values.name, phone: values.phone, address: { line1: values.line1, city: values.city, province: values.province, postalCode: values.postalCode } },
          profile,
          user.email,
        ).catch((e) => console.warn('Profile not updated', e))
      }
      if (mode === 'custom') clearStudio()
      else bag.clear()
      navigate(`/order/success/${orderId}`, { replace: true })
    } catch (err) {
      console.error(err)
      toast({ title: 'Your order could not be placed', description: friendlyFirebaseError(err), tone: 'error', duration: 7000 })
    } finally {
      setStage('')
    }
  })

  if (loading) return <PageLoader />

  if (!built.items.length) {
    return (
      <div className="container-x py-16">
        <EmptyState
          title={mode === 'custom' ? 'No design to check out' : 'Your bag is empty'}
          description={built.problems[0] || 'Add something to your bag or design a piece in the Studio first.'}
          action={<Button to={mode === 'custom' ? '/customize' : '/shop'}>{mode === 'custom' ? 'Open the Studio' : 'Go to shop'}</Button>}
        />
      </div>
    )
  }

  return (
    <div className="container-x pt-10 sm:pt-14">
      <p className="eyebrow mb-3">{mode === 'custom' ? 'Custom order' : 'Checkout'}</p>
      <h1 className="display text-5xl sm:text-6xl">Delivery details</h1>

      <form onSubmit={placeOrder} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          {built.problems.length > 0 && (
            <Notice tone="danger" icon={AlertCircle}>
              <p className="font-semibold">Please fix these before placing your order:</p>
              <ul className="mt-1 list-disc pl-5">{built.problems.map((p) => <li key={p}>{p}</li>)}</ul>
              <Link to={mode === 'custom' ? '/customize' : '/bag'} className="mt-2 inline-block font-semibold underline">{mode === 'custom' ? 'Back to the Studio' : 'Back to your bag'}</Link>
            </Notice>
          )}
          <section aria-labelledby="address-title" className="card-surface p-6 sm:p-8">
            <h2 id="address-title" className="text-lg font-semibold">Where should we deliver?</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input label="Receiver’s full name" required autoComplete="name" {...form.bind('name')} />
              <Input label="Phone (WhatsApp preferred)" type="tel" required autoComplete="tel" placeholder="03XX XXXXXXX" {...form.bind('phone')} />
              <Input className="sm:col-span-2" label="Address" required autoComplete="street-address" placeholder="House, street, area" {...form.bind('line1')} />
              <Input label="City" required autoComplete="address-level2" {...form.bind('city')} />
              <Select label="Province" required placeholder="Choose province" options={PROVINCES} {...form.bind('province')} />
              <Input label="Postal code" autoComplete="postal-code" hint="Optional" {...form.bind('postalCode')} />
              <Textarea className="sm:col-span-2" rows={2} label="Delivery notes" hint="Optional, e.g. nearest landmark or best time to call" {...form.bind('notes')} />
            </div>
            <Checkbox className="mt-5" id="save-profile" label="Save these details to my profile" checked={saveProfile} onChange={(e) => setSaveProfile(e.target.checked)} />
          </section>

          <section aria-labelledby="payment-title" className="card-surface p-6 sm:p-8">
            <h2 id="payment-title" className="text-lg font-semibold">Payment</h2>
            <p className="mt-1 text-sm muted">
              Nothing is charged on this website. {plan === 'advance'
                ? 'Once we confirm the final price, your order page shows our account details: you send the advance from your own app and type the transaction ID there.'
                : 'You pay in cash when your order arrives.'}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="payment-title">
              {plans.map((id) => {
                const advance = id === 'advance'
                const Icon = advance ? Wallet : Truck
                return (
                  <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors ${plan === id ? 'border-chocolate bg-cream/40' : 'border-cream hover:border-line'}`}>
                    <input type="radio" name="payment-plan" value={id} checked={plan === id} onChange={() => setPlanChoice(id)} className="mt-1 size-4 accent-chocolate" />
                    <span>
                      <span className="flex items-start gap-2 font-semibold"><Icon className="mt-1 size-4 shrink-0 text-terracotta-dark" aria-hidden />{advance ? `${pct}% advance, rest on delivery` : 'Cash on delivery'}</span>
                      <span className="mt-1 block text-sm muted">
                        {advance
                          ? `About ${formatPrice(percentOf(total, pct))} by ${advanceVia(payments)} before we start, and the rest when it arrives.`
                          : 'Pay the full amount in cash when your order arrives.'}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
            {plan === 'advance' && methods.length > 1 && (
              <fieldset className="mt-5">
                <legend className="text-sm font-semibold">I will pay the advance with</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {methods.map((m) => (
                    <label key={m} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-terracotta-dark ${method === m ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/40'}`}>
                      <input type="radio" name="payment-method" value={m} checked={method === m} onChange={() => setMethodChoice(m)} className="sr-only" />
                      {METHOD_LABELS[m]}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-surface space-y-5 p-6">
            <h2 className="text-lg font-semibold">Your order</h2>
            <ul className="space-y-4">
              {built.items.map((i) => (
                <li key={i.productId + i.sizeId + i.colors.join()} className="flex gap-3">
                  <img src={i.image} alt="" className="size-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-semibold">{i.name}</p>
                    <p className="muted">{[i.sizeLabel, i.colors.join(', ')].filter(Boolean).join(' · ')} · Qty {i.qty}</p>
                    {i.customization?.text && <p className="muted">“{i.customization.text}”</p>}
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(i.lineTotal)}</p>
                </li>
              ))}
            </ul>
            {mode === 'custom' && (
              <p className="flex items-center gap-2 rounded-xl bg-cream/60 px-3 py-2 text-xs">
                <Sparkles className="size-4 text-terracotta-dark" /> {ref ? 'Reference image will be attached.' : 'No reference image.'} <Link to="/customize" className="ml-auto font-semibold underline">Edit design</Link>
              </p>
            )}
            {mode === 'bag' ? (
              <CouponField code={bag.couponCode} setCode={bag.setCouponCode} state={coupon} />
            ) : (
              <CouponField code={customCoupon} setCode={setCustomCoupon} state={coupon} />
            )}
            <dl className="space-y-2 border-t border-cream pt-4 text-sm">
              <div className="flex justify-between"><dt className="muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-[#3E4630]"><dt>Discount</dt><dd>−{formatPrice(discount)}</dd></div>}
              <div className="flex justify-between"><dt className="muted">Delivery</dt><dd>{shipping ? formatPrice(shipping) : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-cream pt-3 text-base font-semibold"><dt>Estimated total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            {plan === 'advance' && (
              <div className="rounded-xl bg-cream/60 px-3 py-2.5 text-sm">
                <dl className="space-y-1">
                  <div className="flex justify-between gap-3"><dt className="muted">Advance ({pct}%)</dt><dd className="whitespace-nowrap font-semibold">≈ {formatPrice(percentOf(total, pct))}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="muted">On delivery</dt><dd className="whitespace-nowrap">≈ {formatPrice(total - percentOf(total, pct))}</dd></div>
                </dl>
                <p className="mt-1.5 text-xs muted">You send the advance after we confirm the final price.</p>
              </div>
            )}
            {delivery && <p className="text-sm muted">Estimated delivery: <span className="font-semibold text-chocolate">{formatRange(delivery.from, delivery.to)}</span></p>}
            {mode === 'custom' && <p className="rounded-xl bg-[#F7E7C8] p-3 text-xs text-[#6A4A12]">Custom orders may require final price confirmation by the shop before work begins.</p>}
            <Button type="submit" variant="accent" size="lg" className="w-full" icon={Lock} loading={!!stage || form.submitting} disabled={built.problems.length > 0}>
              {stage || 'Place order'}
            </Button>
            <p className="text-center text-xs muted">By placing this order you agree to be contacted on WhatsApp or phone about it.</p>
          </div>
        </aside>
      </form>
    </div>
  )
}

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ArrowRight, ShoppingBag, AlertCircle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { QuantityStepper } from '../../components/ui/QuantityStepper'
import { EmptyState, PageLoader } from '../../components/ui/Feedback'
import { CouponField, useCoupon } from './CouponField'
import { useBag } from '../../context/BagContext'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { shopPaymentSentence } from '../../utils/payment'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { resolveBag } from '../../utils/bag'
import { shippingFor } from '../../utils/pricing'
import { formatPrice } from '../../utils/format'

export default function Bag() {
  useDocumentTitle('Your bag')
  const bag = useBag()
  const { getById, loading } = useCatalog()
  const { pricing, store, payments } = useSettings()
  const lines = useMemo(() => resolveBag(bag.items, getById, pricing), [bag.items, getById, pricing])
  const subtotal = lines.reduce((n, l) => n + (l.line?.total || 0), 0)
  const coupon = useCoupon(bag.couponCode, subtotal)
  const afterDiscount = subtotal - coupon.discount
  const shipping = lines.length ? shippingFor(afterDiscount, store) : 0
  const blocked = lines.some((l) => l.problem)

  if (loading) return <PageLoader />

  return (
    <div className="container-x pt-10 sm:pt-14">
      <h1 className="display text-5xl sm:text-7xl">Your bag</h1>
      {lines.length === 0 ? (
        <EmptyState className="mt-10" title="Your bag is empty" description="Find something handmade you love, or design your own piece in the Studio." action={<div className="flex flex-wrap justify-center gap-3"><Button to="/shop" icon={ShoppingBag}>Start shopping</Button><Button to="/customize" variant="secondary">Design your own</Button></div>} />
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4 py-6 sm:gap-6">
                <Link to={`/product/${l.slug}`} className="image-bed size-28 shrink-0 sm:size-36"><img src={l.image} alt="" className="h-full w-full object-cover" /></Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/product/${l.slug}`} className="font-semibold hover:underline">{l.name}</Link>
                      <p className="text-sm muted">{[l.sizeLabel, l.color].filter(Boolean).join(' · ')}</p>
                      {l.line && <p className="mt-1 text-sm muted">{formatPrice(l.line.unitPrice)} each</p>}
                    </div>
                    <p className="font-semibold">{l.line ? formatPrice(l.line.total) : '—'}</p>
                  </div>
                  {l.problem && <p className="mt-2 flex items-center gap-1.5 text-sm text-danger"><AlertCircle className="size-4" />{l.problem}</p>}
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <QuantityStepper size="sm" value={l.qty} onChange={(q) => bag.updateQty(l.key, q)} max={l.maxQty || 20} label={`Quantity for ${l.name}`} />
                    <button type="button" onClick={() => bag.remove(l.key)} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold muted hover:bg-cream hover:text-danger" aria-label={`Remove ${l.name}`}>
                      <Trash2 className="size-4" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card-surface space-y-5 p-6">
              <h2 className="text-lg font-semibold">Order summary</h2>
              <CouponField code={bag.couponCode} setCode={bag.setCouponCode} state={coupon} />
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                {coupon.discount > 0 && <div className="flex justify-between text-[#3E4630]"><dt>Coupon ({bag.couponCode})</dt><dd>−{formatPrice(coupon.discount)}</dd></div>}
                <div className="flex justify-between"><dt className="muted">Delivery</dt><dd>{shipping ? formatPrice(shipping) : 'Free'}</dd></div>
                {shipping > 0 && store.freeShippingOver > 0 && <p className="text-xs muted">Free delivery on orders over {formatPrice(store.freeShippingOver)}.</p>}
                <div className="flex justify-between border-t border-cream pt-3 text-base font-semibold"><dt>Estimated total</dt><dd>{formatPrice(afterDiscount + shipping)}</dd></div>
              </dl>
              <Button to={blocked ? undefined : '/checkout'} disabled={blocked} variant="accent" size="lg" className="w-full" iconRight={ArrowRight}>Checkout</Button>
              <p className="text-center text-xs muted">{shopPaymentSentence(payments)}</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

import { Info, CalendarClock, Palette } from 'lucide-react'
import { formatPrice, formatRange } from '../../utils/format'
import { productImage, colorImageIndex, isColourPreview } from '../../utils/product'

export function PriceBreakdown({ est }) {
  if (!est) return null
  const rows = [
    ['Base price (per piece)', formatPrice(est.basePrice)],
    est.sizeAdjustment !== 0 && [`Size & complexity (${est.size?.label || 'standard'})`, `${est.sizeAdjustment > 0 ? '+' : '−'}${formatPrice(Math.abs(est.sizeAdjustment))}`],
    est.materialSurcharge > 0 && [`Material (${est.material})`, `+${formatPrice(est.materialSurcharge)}`],
    est.colorFee > 0 && [`Extra colours (${est.extraColors})`, `+${formatPrice(est.colorFee)}`],
    est.personalization > 0 && ['Personalisation', `+${formatPrice(est.personalization)}`],
  ].filter(Boolean)
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3"><dt className="muted">{k}</dt><dd>{v}</dd></div>
      ))}
      <div className="flex justify-between gap-3 border-t border-cream pt-2"><dt className="muted">Customisation charges (per piece)</dt><dd>{formatPrice(est.customizationCharges)}</dd></div>
      <div className="flex justify-between gap-3"><dt className="muted">Price per piece</dt><dd className="font-semibold">{formatPrice(est.unitPrice)}</dd></div>
      <div className="flex justify-between gap-3"><dt className="muted">Quantity</dt><dd>× {est.qty}</dd></div>
      {est.discount > 0 && <div className="flex justify-between gap-3 text-[#3E4630]"><dt>Bulk discount ({est.discountPercent}%)</dt><dd>−{formatPrice(est.discount)}</dd></div>}
    </dl>
  )
}

export function PricePanel({ product, draft, est, delivery }) {
  const idx = product ? colorImageIndex(product, draft.colors?.[0]) : null
  const img = product ? productImage(product, idx ?? 0) : null
  const photoMatches = product && (idx !== null)
  const preview = photoMatches && isColourPreview(product.images?.[idx])
  return (
    <div className="card-surface overflow-hidden">
      {product ? (
        <>
          <div className="relative aspect-[4/3] bg-cream">
            <img key={img} src={img} alt={product.name} className="h-full w-full animate-fade-up object-cover" />
            {preview && (
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-chocolate">
                <Palette className="size-3.5 text-terracotta-dark" aria-hidden /> Colour preview
              </span>
            )}
            {draft.colors?.length > 0 && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1.5 backdrop-blur">
                {draft.colors.map((name) => {
                  const c = product.colors?.find((x) => x.name === name)
                  return <span key={name} title={name} className="size-5 rounded-full ring-1 ring-black/10" style={{ background: c?.hex || '#ccc' }} />
                })}
                <span className="pl-1 pr-1 text-xs font-semibold">Your palette</span>
              </div>
            )}
          </div>
          <div className="p-5">
            <p className="font-semibold">{product.name}</p>
            {!photoMatches && draft.colors?.length > 0 && (
              <p className="mt-1 text-xs muted">Photo shows the original colours. Yours will be made in {draft.colors.join(' & ')}.</p>
            )}
            {preview && (
              <p className="mt-1 text-xs muted">The photo was recoloured on a computer to preview {draft.colors[0]}. Real yarn can look a little different.</p>
            )}
            <div className="mt-4"><PriceBreakdown est={est} /></div>
            <div className="mt-4 flex items-end justify-between border-t border-cream pt-4">
              <span className="text-sm font-semibold">Estimated total</span>
              <span className="display text-4xl" aria-live="polite">{formatPrice(est.total)}</span>
            </div>
            {delivery && (
              <p className="mt-3 flex items-center gap-2 text-sm muted"><CalendarClock className="size-4 text-terracotta-dark" aria-hidden /> Estimated delivery {formatRange(delivery.from, delivery.to)}</p>
            )}
            <p className="mt-4 flex gap-2 rounded-xl bg-cream/70 p-3 text-xs leading-relaxed">
              <Info className="mt-0.5 size-4 shrink-0 text-terracotta-dark" aria-hidden />
              This is an estimate. Custom orders may need a final price confirmation from us before work begins.
            </p>
          </div>
        </>
      ) : (
        <div className="p-6 text-center">
          <p className="display text-3xl">Your design</p>
          <p className="mt-2 text-sm muted">Choose a piece to see a live price estimate here.</p>
        </div>
      )}
    </div>
  )
}

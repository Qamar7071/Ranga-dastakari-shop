import { Droplets, Wind, Archive, Sparkles, Printer } from 'lucide-react'
import { YarnMark } from '../common/Logo'

const DEFAULT_CARE = {
  wash: 'Hand wash in cool water with a mild detergent. Do not wring.',
  dry: 'Press out water in a towel, then dry flat in the shade.',
  store: 'Store folded in a breathable cotton bag, away from direct sun.',
  notes: 'Every piece is handmade, so tiny variations are part of its charm.',
}

/** Digital Product Care Card. Printable. */
export function CareCard({ product, orderCode, printable = false }) {
  const care = { ...DEFAULT_CARE, ...Object.fromEntries(Object.entries(product?.care || {}).filter(([, v]) => v)) }
  const rows = [
    { icon: Droplets, label: 'Washing', text: care.wash },
    { icon: Wind, label: 'Drying', text: care.dry },
    { icon: Archive, label: 'Storing', text: care.store },
    { icon: Sparkles, label: 'Good to know', text: care.notes },
  ]
  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-beige-dark bg-cream p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Digital care card</p>
          <h3 className="display mt-2 text-3xl">{product?.name || 'Your handmade piece'}</h3>
          {orderCode && <p className="mt-1 text-sm muted">Order {orderCode}</p>}
        </div>
        <YarnMark className="size-12 shrink-0" />
      </div>
      <dl className="mt-6 grid gap-5 sm:grid-cols-2">
        {rows.map(({ icon: Icon, label, text }) => (
          <div key={label} className="flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-beige text-terracotta-dark"><Icon className="size-4" aria-hidden /></span>
            <div>
              <dt className="text-sm font-semibold">{label}</dt>
              <dd className="mt-0.5 text-sm muted">{text}</dd>
            </div>
          </div>
        ))}
      </dl>
      {product?.materials?.length > 0 && <p className="mt-6 border-t border-beige-dark pt-4 text-xs muted">Materials: {product.materials.join(', ')}</p>}
      {printable && (
        <button type="button" onClick={() => window.print()} className="no-print mt-5 inline-flex items-center gap-2 text-sm font-semibold text-terracotta-dark">
          <Printer className="size-4" /> Print care card
        </button>
      )}
    </div>
  )
}

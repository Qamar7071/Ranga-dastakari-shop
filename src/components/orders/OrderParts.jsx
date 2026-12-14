import { Link } from 'react-router-dom'
import { ChevronRight, Palette, Ruler, Type, PartyPopper, MessageSquareText, ImageIcon, MessageCircle } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { MiniTimeline } from './StatusTimeline'
import { formatDate, formatPrice, plural } from '../../utils/format'
import { statusLabel } from '../../utils/orderStatus'
import { useSettings } from '../../context/SettingsContext'
import { hasUnreadChat } from '../../utils/chat'

/** Small "new message" pill for order lists. */
export function UnreadChatBadge({ label = 'New message', className = '' }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-terracotta-dark px-2 py-0.5 text-[0.7rem] font-semibold text-white ${className}`}>
      <MessageCircle className="size-3" aria-hidden />
      {label}
    </span>
  )
}

export function orderTotal(order) {
  return order.pricing?.finalPrice ?? order.pricing?.estimatedTotal ?? 0
}

export function OrderCard({ order, to }) {
  const count = order.items.reduce((n, i) => n + i.qty, 0)
  return (
    <Link to={to} className="card-surface group block p-5 transition-shadow hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex flex-wrap items-center gap-2 font-semibold">{order.orderCode}{hasUnreadChat(order, 'customer') && <UnreadChatBadge label="New reply" />}</p>
          <p className="text-sm muted">{formatDate(order.createdAt)} · {plural(count, 'item')} · {order.type === 'custom' ? 'Custom order' : 'Ready-made'}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="flex -space-x-3">
          {order.items.slice(0, 3).map((i, idx) => (
            <img key={idx} src={i.image} alt="" className="size-12 rounded-xl border-2 border-white object-cover" />
          ))}
        </div>
        <p className="min-w-0 flex-1 truncate text-sm">{order.items.map((i) => i.name).join(', ')}</p>
        <ChevronRight className="size-5 text-muted transition-transform group-hover:translate-x-1" />
      </div>
      <div className="mt-4">
        <MiniTimeline status={order.status} />
        <div className="mt-2 flex justify-between text-xs muted">
          <span>{statusLabel(order.status)}</span>
          <span className="font-semibold text-chocolate">
            {order.pricing?.finalPrice != null ? formatPrice(order.pricing.finalPrice) : `Est. ${formatPrice(order.pricing?.estimatedTotal)}`}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function CustomizationDetails({ c, item }) {
  const { occasions } = useSettings()
  if (!c && !item) return null
  const occasion = occasions.find((o) => o.id === c?.occasion)?.label || c?.occasion
  const rows = [
    item?.sizeLabel && { icon: Ruler, label: 'Size', value: item.sizeLabel },
    item?.colors?.length && { icon: Palette, label: 'Colours', value: item.colors.join(', ') },
    item?.material && { icon: Palette, label: 'Material', value: item.material },
    occasion && { icon: PartyPopper, label: 'Occasion', value: occasion },
    c?.text && { icon: Type, label: 'Personalisation', value: `“${c.text}”` },
    c?.instructions && { icon: MessageSquareText, label: 'Instructions', value: c.instructions },
  ].filter(Boolean)
  return (
    <div className="space-y-2">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex gap-2">
            <Icon className="mt-0.5 size-4 shrink-0 text-terracotta-dark" aria-hidden />
            <div className="min-w-0">
              <dt className="inline font-semibold">{label}: </dt>
              <dd className="inline break-words muted">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      {c?.referenceImage?.url?.startsWith('data:') ? (
        <figure className="mt-2 max-w-xs">
          <img src={c.referenceImage.url} alt="Customer reference" className="w-full rounded-2xl bg-cream/60 object-contain" />
          <figcaption className="mt-1 flex items-center gap-1.5 text-xs font-semibold"><ImageIcon className="size-3.5" aria-hidden /> Reference image from the customer</figcaption>
        </figure>
      ) : c?.referenceImage?.url && (
        <a href={c.referenceImage.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-3 rounded-2xl bg-cream/60 p-2 pr-4 text-sm font-semibold hover:bg-cream">
          <img src={c.referenceImage.url} alt="Customer reference" className="size-14 rounded-xl object-cover" />
          <span className="flex items-center gap-1.5"><ImageIcon className="size-4" /> View reference image</span>
        </a>
      )}
    </div>
  )
}

export function OrderItems({ order }) {
  return (
    <ul className="divide-y divide-cream">
      {order.items.map((item, i) => (
        <li key={i} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <img src={item.image} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm font-semibold">{formatPrice(item.lineTotal)}</p>
            </div>
            <p className="mb-2 text-sm muted">Qty {item.qty} × {formatPrice(item.unitPrice)}</p>
            <CustomizationDetails c={item.customization} item={item} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function OrderPriceSummary({ order }) {
  const p = order.pricing || {}
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt className="muted">Items</dt><dd>{formatPrice(p.subtotal)}</dd></div>
      {p.discount > 0 && <div className="flex justify-between"><dt className="muted">Discount {p.couponCode && `(${p.couponCode})`}</dt><dd>−{formatPrice(p.discount)}</dd></div>}
      <div className="flex justify-between"><dt className="muted">Delivery</dt><dd>{p.shippingFee ? formatPrice(p.shippingFee) : 'Free'}</dd></div>
      <div className="flex justify-between border-t border-cream pt-2"><dt className="font-semibold">Estimated total</dt><dd className="font-semibold">{formatPrice(p.estimatedTotal)}</dd></div>
      <div className="flex justify-between rounded-xl bg-cream/60 px-3 py-2">
        <dt className="font-semibold">Confirmed final price</dt>
        <dd className="font-semibold">{p.finalPrice != null ? formatPrice(p.finalPrice) : <span className="font-normal muted">Awaiting confirmation</span>}</dd>
      </div>
      {p.priceNote && <p className="text-xs muted">Note from the shop: {p.priceNote}</p>}
    </dl>
  )
}

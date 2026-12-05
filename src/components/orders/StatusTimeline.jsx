import { Check, X, ClipboardList, BadgeCheck, PenTool, Scissors, SearchCheck, Truck, Gift } from 'lucide-react'
import { ORDER_FLOW, SIDE_STATUSES, statusIndex } from '../../utils/orderStatus'
import { formatDateTime } from '../../utils/format'

const ICONS = { received: ClipboardList, confirmed: BadgeCheck, designing: PenTool, making: Scissors, quality_check: SearchCheck, dispatched: Truck, delivered: Gift }

/** Full vertical timeline with dates from statusHistory. */
export function StatusTimeline({ order }) {
  const history = order.statusHistory || []
  const when = (id) => [...history].reverse().find((h) => h.status === id)
  const side = SIDE_STATUSES[order.status]
  // For rejected/cancelled orders, show how far it got before stopping.
  const reached = side
    ? Math.max(...history.map((h) => statusIndex(h.status)).filter((i) => i >= 0), 0)
    : statusIndex(order.status)

  return (
    <ol className="relative space-y-0" aria-label="Order progress">
      {ORDER_FLOW.map((step, i) => {
        const done = i < reached || (i === reached && !side && order.status === 'delivered')
        const current = !side && i === reached && order.status !== 'delivered'
        const entry = when(step.id)
        const Icon = ICONS[step.id]
        const last = i === ORDER_FLOW.length - 1 && !side
        return (
          <li key={step.id} className="relative flex gap-4 pb-7 last:pb-0" aria-current={current ? 'step' : undefined}>
            {!last && <span className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${i < reached ? 'bg-sage' : 'bg-beige-dark'}`} aria-hidden />}
            <span
              className={`relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                done ? 'border-sage bg-sage text-ink' : current ? 'border-terracotta bg-terracotta text-white shadow-[0_0_0_6px_rgba(185,117,91,0.18)]' : 'border-beige-dark bg-cream text-ink-soft'
              }`}
            >
              {done ? <Check className="size-5" strokeWidth={3} /> : <Icon className="size-[18px]" />}
            </span>
            <div className="pt-1.5">
              <p className={`font-semibold ${!done && !current ? 'text-ink-soft' : ''}`}>
                {step.label}
                {current && <span className="ml-2 rounded-full bg-[#F3E1D8] px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-terracotta-dark">Current</span>}
              </p>
              <p className="text-sm muted">{entry ? formatDateTime(entry.at) : step.description}</p>
              {entry?.note && entry.note !== 'Order placed' && <p className="mt-1 text-sm">“{entry.note}”</p>}
            </div>
          </li>
        )
      })}
      {side && (
        <li className="relative flex gap-4 pt-7">
          <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full bg-danger text-white"><X className="size-5" strokeWidth={3} /></span>
          <div className="pt-1.5">
            <p className="font-semibold text-danger">{side.label}</p>
            <p className="text-sm muted">{formatDateTime(when(order.status)?.at)}</p>
            {(order.rejectionReason || when(order.status)?.note) && <p className="mt-1 text-sm">“{order.rejectionReason || when(order.status)?.note}”</p>}
          </div>
        </li>
      )}
    </ol>
  )
}

/** Compact horizontal progress bar for order cards. */
export function MiniTimeline({ status }) {
  const side = SIDE_STATUSES[status]
  const idx = statusIndex(status)
  return (
    <div aria-label={`Progress: ${side ? side.label : ORDER_FLOW[idx]?.label}`}>
      <div className="flex gap-1">
        {ORDER_FLOW.map((s, i) => (
          <span key={s.id} className={`h-1.5 flex-1 rounded-full ${side ? 'bg-[#F6DCD6]' : i <= idx ? (status === 'delivered' ? 'bg-sage' : 'bg-terracotta') : 'bg-beige-dark'}`} />
        ))}
      </div>
    </div>
  )
}

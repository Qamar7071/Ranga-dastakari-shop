import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { CheckCircle2, XCircle, ArrowRight, Phone, Mail, AlertTriangle, Save, Ban } from 'lucide-react'
import { AdminHeader, Panel } from '../../components/admin/AdminUI'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { StatusTimeline } from '../../components/orders/StatusTimeline'
import { OrderItems, OrderPriceSummary } from '../../components/orders/OrderParts'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { Button } from '../../components/common/Button'
import { Input, Textarea } from '../../components/common/Field'
import { ConfirmDialog } from '../../components/common/Modal'
import { PageLoader, EmptyState, Notice } from '../../components/common/Feedback'
import { useOrder } from '../../hooks/useOrders'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { confirmOrder, rejectOrder, advanceOrder, setPaymentStatus, saveAdminNote } from '../../services/orderService'
import { getProduct } from '../../services/productService'
import { useAsync } from '../../hooks/useAsync'
import { nextStatuses, statusLabel } from '../../utils/orderStatus'
import { estimatePrice } from '../../utils/pricing'
import { statusUpdateText } from '../../utils/whatsapp'
import { formatDateTime, formatPrice, formatRange } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'
import { OrderChat } from '../../components/orders/OrderChat'

export default function AdminOrderDetail() {
  const { orderId } = useParams()
  const { order, loading, error } = useOrder(orderId)
  useDocumentTitle(order ? `Order ${order.orderCode}` : 'Order')
  if (loading) return <PageLoader />
  if (!order) return <EmptyState title="Order not found" description={error} />
  return <OrderAdminView order={order} />
}

/** Recompute every line with today's product + rules and compare to what was stored. */
function usePriceCheck(order) {
  const { pricing } = useSettings()
  const products = useAsync(() => Promise.all(order.items.map((i) => getProduct(i.productId))), [order.id])
  if (!products.data) return { loading: true, issues: [] }
  const issues = []
  order.items.forEach((item, idx) => {
    const p = products.data[idx]
    if (!p) return issues.push(`${item.name}: product no longer exists, so the price could not be re-checked.`)
    const est = estimatePrice(p, { sizeId: item.sizeId, colors: item.colors, qty: item.qty, material: item.material, text: item.customization?.text || '' }, pricing)
    if (Math.abs(est.total - item.lineTotal) > 1) issues.push(`${item.name}: stored ${formatPrice(item.lineTotal)}, recalculated with today’s rules ${formatPrice(est.total)}.`)
  })
  const p = order.pricing
  const expected = p.subtotal - (p.discount || 0) + (p.shippingFee || 0)
  const sumLines = order.items.reduce((n, i) => n + i.lineTotal, 0)
  if (Math.abs(sumLines - p.subtotal) > 1) issues.push(`Item totals add up to ${formatPrice(sumLines)} but the subtotal says ${formatPrice(p.subtotal)}.`)
  if (Math.abs(expected - p.estimatedTotal) > 1) issues.push(`Subtotal − discount + delivery = ${formatPrice(expected)}, but the estimate says ${formatPrice(p.estimatedTotal)}.`)
  return { loading: false, issues }
}

function OrderAdminView({ order }) {
  const { store } = useSettings()
  const { reload } = useCatalog()
  const { toast } = useToast()
  const check = usePriceCheck(order)
  const [finalPrice, setFinalPrice] = useState(String(order.pricing.estimatedTotal))
  const [priceNote, setPriceNote] = useState('')
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [tracking, setTracking] = useState(order.delivery?.trackingNo || '')
  const [adminNote, setAdminNote] = useState(order.adminNote || '')
  const [busy, setBusy] = useState('')
  const [errors, setErrors] = useState({})
  const [confirmCancel, setConfirmCancel] = useState(false)

  const run = async (key, fn, success) => {
    setBusy(key)
    try {
      await fn()
      toast({ title: success })
      setNote('')
      reload()
    } catch (err) {
      toast({ title: 'Action failed', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy('')
    }
  }

  const accept = () => {
    const n = Number(finalPrice)
    if (!Number.isFinite(n) || n < 0) return setErrors({ finalPrice: 'Enter the final price in rupees.' })
    setErrors({})
    run('accept', () => confirmOrder(order, { finalPrice: Math.round(n), note: priceNote.trim() }), 'Order accepted and price confirmed')
  }
  const reject = () => {
    if (reason.trim().length < 5) return setErrors({ reason: 'Tell the customer why (at least 5 characters).' })
    setErrors({})
    run('reject', () => rejectOrder(order, reason.trim()), 'Order rejected')
  }

  const forward = nextStatuses(order.status, 'admin').filter((s) => !['rejected', 'cancelled'].includes(s))
  const canCancel = nextStatuses(order.status, 'admin').includes('cancelled') && order.status !== 'received'
  const c = order.customer

  return (
    <div>
      <AdminHeader
        back={{ to: '/admin/orders', label: 'Orders' }}
        title={order.orderCode}
        description={`Placed ${formatDateTime(order.createdAt)} · ${order.type === 'custom' ? 'Custom order' : 'Ready-made order'}`}
        actions={<StatusBadge status={order.status} />}
      />

      {!check.loading && check.issues.length > 0 && (
        <Notice tone="warn" icon={AlertTriangle} className="mb-6">
          <p className="font-semibold">Price check: please review before confirming</p>
          <ul className="mt-1 list-disc pl-5">{check.issues.map((i) => <li key={i}>{i}</li>)}</ul>
          <p className="mt-1 text-xs">Differences can mean your pricing rules changed since the order was placed, or that the estimate was altered.</p>
        </Notice>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {order.status === 'received' && (
            <Panel title="Review this order">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4 rounded-2xl bg-sage-light/50 p-4">
                  <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-5" /> Accept</p>
                  <Input id="finalPrice" label="Final price (Rs)" type="number" min="0" value={finalPrice} onChange={(e) => setFinalPrice(e.target.value)} error={errors.finalPrice} hint={`Customer’s estimate: ${formatPrice(order.pricing.estimatedTotal)} (incl. delivery)`} />
                  <Input id="priceNote" label="Note to customer" placeholder="Optional, e.g. ‘Includes gift wrapping’" value={priceNote} onChange={(e) => setPriceNote(e.target.value)} />
                  <Button onClick={accept} loading={busy === 'accept'} icon={CheckCircle2} className="w-full">Accept & confirm price</Button>
                </div>
                <div className="space-y-4 rounded-2xl bg-[#F6DCD6]/50 p-4">
                  <p className="flex items-center gap-2 font-semibold"><XCircle className="size-5" /> Reject</p>
                  <Textarea id="reason" label="Reason (shown to the customer)" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} error={errors.reason} />
                  <Button variant="danger" onClick={reject} loading={busy === 'reject'} icon={XCircle} className="w-full">Reject order</Button>
                </div>
              </div>
            </Panel>
          )}

          {forward.length > 0 && order.status !== 'received' && (
            <Panel title="Update status">
              <p className="mb-4 text-sm muted">Current status: <strong className="text-ink">{statusLabel(order.status)}</strong>. Customers see each change on their timeline straight away.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input id="status-note" label="Note for the timeline" placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
                {forward.includes('dispatched') && <Input id="tracking" label="Courier tracking number" placeholder="Optional" value={tracking} onChange={(e) => setTracking(e.target.value)} />}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {forward.map((s, i) => (
                  <Button key={s} variant={i === 0 ? 'primary' : 'outline'} iconRight={ArrowRight} loading={busy === s} onClick={() => run(s, () => advanceOrder(order, s, { note: note.trim(), trackingNo: s === 'dispatched' ? tracking.trim() : undefined }), `Moved to ${statusLabel(s)}`)}>
                    {i === 0 ? `Move to ${statusLabel(s)}` : `Skip to ${statusLabel(s)}`}
                  </Button>
                ))}
              </div>
            </Panel>
          )}

          <OrderChat order={order} viewer="admin" />
          <Panel title="Items & customisation"><OrderItems order={order} /></Panel>
          <Panel title="Timeline"><StatusTimeline order={order} /></Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Customer">
            <p className="font-semibold">{c.name}</p>
            <div className="mt-2 space-y-1.5 text-sm">
              <a href={`tel:${c.phone}`} className="flex items-center gap-2 hover:underline"><Phone className="size-4" />{c.phone}</a>
              <a href={`mailto:${c.email}`} className="flex items-center gap-2 break-all hover:underline"><Mail className="size-4" />{c.email}</a>
            </div>
            <WhatsAppButton className="mt-4 w-full" size="sm" phone={c.phone} text={statusUpdateText(order, store.name)}>Notify on WhatsApp</WhatsAppButton>
            <p className="mt-2 text-xs muted">Opens WhatsApp with a status message for this customer. You press send.</p>
          </Panel>
          <Panel title="Price"><OrderPriceSummary order={order} /></Panel>
          <Panel title="Delivery">
            <div className="space-y-1 text-sm">
              <p>{order.delivery.name} · {order.delivery.phone}</p>
              <p className="muted">{order.delivery.address}, {order.delivery.city}, {order.delivery.province} {order.delivery.postalCode}</p>
              {order.delivery.notes && <p className="pt-1">Note: {order.delivery.notes}</p>}
              {order.delivery.estimatedFrom && <p className="pt-1">Promised: {formatRange(order.delivery.estimatedFrom, order.delivery.estimatedTo)}</p>}
              {order.delivery.trackingNo && <p className="pt-1">Tracking: <strong>{order.delivery.trackingNo}</strong></p>}
            </div>
          </Panel>
          <Panel title="Payment">
            <p className="text-sm">{order.payment.method === 'cod' ? 'Cash on Delivery' : 'Confirm on WhatsApp'} · <strong>{order.payment.status === 'paid' ? 'Paid' : 'Unpaid'}</strong></p>
            <Button className="mt-3" size="sm" variant="outline" loading={busy === 'pay'} onClick={() => run('pay', () => setPaymentStatus(order, order.payment.status === 'paid' ? 'unpaid' : 'paid'), 'Payment status updated')}>
              Mark as {order.payment.status === 'paid' ? 'unpaid' : 'paid'}
            </Button>
          </Panel>
          <Panel title="Private note">
            <Textarea id="admin-note" rows={3} placeholder="Only admins can see this" value={adminNote} onChange={(e) => setAdminNote(e.target.value)} />
            <Button className="mt-3" size="sm" variant="outline" icon={Save} loading={busy === 'note'} onClick={() => run('note', () => saveAdminNote(order, adminNote.trim()), 'Note saved')}>Save note</Button>
          </Panel>
          {canCancel && (
            <Button variant="ghost" icon={Ban} className="w-full text-danger" onClick={() => setConfirmCancel(true)}>Cancel this order</Button>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        loading={busy === 'cancel'}
        onConfirm={async () => { await run('cancel', () => advanceOrder(order, 'cancelled', { note: 'Cancelled by the shop' }), 'Order cancelled'); setConfirmCancel(false) }}
        title="Cancel this order?"
        message="Reserved stock for ready-made items will be returned. The customer will see the order as cancelled."
        confirmLabel="Cancel order"
      />
    </div>
  )
}

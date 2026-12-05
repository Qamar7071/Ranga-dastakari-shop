import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, XCircle, Star, CheckCircle2 } from 'lucide-react'
import { StatusTimeline } from '../../components/orders/StatusTimeline'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { OrderItems, OrderPriceSummary } from '../../components/orders/OrderParts'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { CareCard } from '../../components/products/CareCard'
import { Button } from '../../components/common/Button'
import { Input, Textarea } from '../../components/common/Field'
import { RatingInput } from '../../components/common/Rating'
import { ConfirmDialog, Modal } from '../../components/common/Modal'
import { PageLoader, EmptyState, Notice } from '../../components/common/Feedback'
import { useOrder } from '../../hooks/useOrders'
import { useAsync } from '../../hooks/useAsync'
import { useAuth } from '../../context/AuthContext'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { cancelOrderByCustomer } from '../../services/orderService'
import { createReview, listMyReviews } from '../../services/reviewService'
import { formatDateTime, formatRange } from '../../utils/format'
import { nextStatuses } from '../../utils/orderStatus'
import { friendlyFirebaseError } from '../../utils/validation'
import { OrderChat } from '../../components/orders/OrderChat'

export default function OrderDetail() {
  const { orderId } = useParams()
  const { order, loading, error } = useOrder(orderId)
  useDocumentTitle(order ? `Order ${order.orderCode}` : 'Order')
  if (loading) return <PageLoader />
  if (!order || error) return <EmptyState title="Order not found" description={error || 'This order does not exist or is not yours.'} action={<Button to="/account/orders">Back to my orders</Button>} />
  return <OrderView order={order} />
}

function OrderView({ order }) {
  const { user, displayName } = useAuth()
  const { getById } = useCatalog()
  const { store } = useSettings()
  const { toast } = useToast()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [reviewItem, setReviewItem] = useState(null)
  const myReviews = useAsync(() => listMyReviews(user.uid), [user.uid])
  const reviewed = new Set((myReviews.data || []).filter((r) => r.orderId === order.id).map((r) => r.productId))
  const canCancel = nextStatuses(order.status, 'customer').includes('cancelled')
  const delivered = order.status === 'delivered'

  const cancel = async () => {
    setCancelling(true)
    try {
      await cancelOrderByCustomer(order)
      toast({ title: 'Order cancelled' })
      setConfirmCancel(false)
    } catch (err) {
      toast({ title: 'Could not cancel', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div>
      <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold muted hover:text-ink"><ArrowLeft className="size-4" /> My orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display text-4xl sm:text-5xl">{order.orderCode}</h1>
          <p className="mt-1 text-sm muted">Placed {formatDateTime(order.createdAt)} · {order.type === 'custom' ? 'Custom order' : 'Ready-made'}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_1.3fr]">
        <section className="card-surface p-6" aria-labelledby="progress-title">
          <h2 id="progress-title" className="mb-6 font-semibold">Order progress</h2>
          <StatusTimeline order={order} />
          {order.delivery?.trackingNo && <p className="mt-6 rounded-xl bg-beige/60 px-4 py-3 text-sm">Courier tracking no: <strong>{order.delivery.trackingNo}</strong></p>}
          <div className="mt-6 flex flex-wrap gap-3 border-t border-beige pt-6">
            <WhatsAppButton size="sm" phone={store.whatsapp} text={`Assalam o Alaikum! I have a question about my order ${order.orderCode}.`}>Ask about this order</WhatsAppButton>
            {canCancel && <Button size="sm" variant="ghost" icon={XCircle} className="text-danger" onClick={() => setConfirmCancel(true)}>Cancel order</Button>}
          </div>
        </section>

        <div className="space-y-6">
          <OrderChat order={order} viewer="customer" />
          <section className="card-surface p-6" aria-labelledby="items-title">
            <h2 id="items-title" className="mb-5 font-semibold">Items</h2>
            <OrderItems order={order} />
            {delivered && (
              <div className="mt-6 space-y-2 border-t border-beige pt-5">
                <p className="text-sm font-semibold">Share your experience</p>
                {order.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate">{item.name}</span>
                    {reviewed.has(item.productId) ? (
                      <span className="flex items-center gap-1 text-[#3E4630]"><CheckCircle2 className="size-4" /> Reviewed</span>
                    ) : (
                      <Button size="sm" variant="outline" icon={Star} onClick={() => setReviewItem(item)}>Write a review</Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="card-surface p-6" aria-labelledby="price-title">
            <h2 id="price-title" className="mb-4 font-semibold">Price</h2>
            <OrderPriceSummary order={order} />
          </section>
          <section className="card-surface space-y-1 p-6 text-sm" aria-labelledby="delivery-title">
            <h2 id="delivery-title" className="mb-3 font-semibold">Delivery</h2>
            <p>{order.delivery.name} · {order.delivery.phone}</p>
            <p className="muted">{order.delivery.address}, {order.delivery.city}, {order.delivery.province}</p>
            {order.delivery.estimatedFrom && <p className="pt-2">Estimated: <strong>{formatRange(order.delivery.estimatedFrom, order.delivery.estimatedTo)}</strong></p>}
            <p className="pt-2">Payment: <strong>{order.payment.method === 'cod' ? 'Cash on Delivery' : 'Confirm on WhatsApp'}</strong> · {order.payment.status === 'paid' ? 'Paid' : 'Unpaid'}</p>
          </section>
        </div>
      </div>

      {delivered && (
        <section className="mt-6 space-y-4" aria-label="Care cards">
          {order.items.map((item) => <CareCard key={item.productId} product={getById(item.productId) || { name: item.name }} orderCode={order.orderCode} printable />)}
        </section>
      )}
      {order.status === 'received' && <Notice className="mt-6">We are reviewing your order. You will see the confirmed final price here once we accept it.</Notice>}

      <ConfirmDialog open={confirmCancel} onClose={() => setConfirmCancel(false)} onConfirm={cancel} loading={cancelling} title="Cancel this order?" message="You can cancel while the order is still being reviewed. This cannot be undone." confirmLabel="Yes, cancel order" />
      <ReviewModal item={reviewItem} order={order} user={user} userName={displayName} onClose={() => setReviewItem(null)} onDone={() => { setReviewItem(null); myReviews.reload() }} />
    </div>
  )
}

function ReviewModal({ item, order, user, userName, onClose, onDone }) {
  const { toast } = useToast()
  const [rating, setRating] = useState(0)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  if (!item) return null
  const submit = async () => {
    const e = {}
    if (!rating) e.rating = 'Choose a star rating.'
    if (text.trim().length < 10) e.text = 'Please write at least 10 characters.'
    if (text.length > 1000) e.text = 'Keep it under 1000 characters.'
    if (title.length > 80) e.title = 'Keep the title under 80 characters.'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    try {
      await createReview({ order, item, user, userName, rating, title, text })
      toast({ title: 'Thank you for your review!', description: 'It will appear on the product page once approved.' })
      setRating(0); setTitle(''); setText('')
      onDone()
    } catch (err) {
      toast({ title: 'Could not save review', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }
  return (
    <Modal open={!!item} onClose={onClose} title={`Review: ${item.name}`} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={submit} loading={saving}>Submit review</Button></>}>
      <div className="space-y-5">
        <div><p id="rating-label" className="mb-2 text-sm font-semibold">Your rating</p><RatingInput value={rating} onChange={setRating} error={errors.rating} /></div>
        <Input id="review-title" label="Title" placeholder="e.g. Beautiful work!" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <Textarea id="review-text" label="Your review" required value={text} onChange={(e) => setText(e.target.value)} error={errors.text} aside={<span className="text-xs muted">{text.length}/1000</span>} />
      </div>
    </Modal>
  )
}

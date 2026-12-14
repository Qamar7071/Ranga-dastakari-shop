import { useParams } from 'react-router-dom'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { PageLoader, EmptyState } from '../../components/ui/Feedback'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { OrderItems, OrderPriceSummary } from '../../components/orders/OrderParts'
import { useOrder } from '../../hooks/useOrders'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { orderConfirmationText } from '../../utils/whatsapp'
import { formatRange, formatPrice } from '../../utils/format'
import { planLabel, isAdvancePlan, percentOf } from '../../utils/payment'

export default function OrderSuccess() {
  useDocumentTitle('Order placed')
  const { orderId } = useParams()
  const { order, loading, error } = useOrder(orderId)
  const { store } = useSettings()
  if (loading) return <PageLoader />
  if (!order || error) return <div className="container-x py-16"><EmptyState title="Order not found" description={error} action={<Button to="/account/orders">My orders</Button>} /></div>

  return (
    <div className="container-x max-w-4xl pt-12">
      <div className="text-center">
        <CheckCircle2 className="mx-auto size-16 animate-fade-up text-sage" strokeWidth={1.5} />
        <p className="eyebrow mt-5">Order received</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">Thank you, {order.customer.name.split(' ')[0]}!</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg muted">
          Your order <strong className="text-chocolate">{order.orderCode}</strong> has been placed. We will review it and confirm the final price with you on WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <WhatsAppButton phone={store.whatsapp} text={orderConfirmationText(order, store.name)} size="lg">Confirm on WhatsApp</WhatsAppButton>
          <Button to={`/account/orders/${order.id}`} variant="secondary" size="lg" iconRight={ArrowRight}>Track this order</Button>
        </div>
        <p className="mt-3 text-xs muted">The WhatsApp button opens a pre-written message. Press send to share your order details with us.</p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="card-surface p-6"><h2 className="mb-5 font-semibold">Items</h2><OrderItems order={order} /></div>
        <div className="space-y-6">
          <div className="card-surface p-6"><h2 className="mb-4 font-semibold">Price</h2><OrderPriceSummary order={order} /></div>
          <div className="card-surface space-y-1 p-6 text-sm">
            <h2 className="mb-3 font-semibold">Delivery</h2>
            <p>{order.delivery.name} · {order.delivery.phone}</p>
            <p className="muted">{order.delivery.address}, {order.delivery.city}, {order.delivery.province}</p>
            {order.delivery.estimatedFrom && <p className="pt-2">Estimated: <strong>{formatRange(order.delivery.estimatedFrom, order.delivery.estimatedTo)}</strong></p>}
            <p className="pt-2">Payment: <strong>{planLabel(order.payment)}</strong></p>
            {isAdvancePlan(order) && (
              <p className="pt-1 muted">
                About {formatPrice(percentOf(order.pricing.estimatedTotal, order.payment.advancePercent))} in advance. Please wait until we confirm the price:
                your order page will then show the exact amount and where to send it.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

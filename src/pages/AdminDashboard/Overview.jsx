import { Link } from 'react-router-dom'
import { ShoppingCart, Clock, CheckCircle2, Wallet, AlertTriangle, Inbox, Hammer, MessageCircle } from 'lucide-react'
import { AdminHeader, StatCard, Panel } from '../../components/admin/AdminUI'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { Button } from '../../components/common/Button'
import { useAllOrders } from '../../hooks/useOrders'
import { useAsync } from '../../hooks/useAsync'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListProducts } from '../../services/productService'
import { adminListMessages } from '../../services/messageService'
import { summarize, popularProducts, orderValue } from '../../utils/analytics'
import { formatPrice, formatDate } from '../../utils/format'
import { isLowStock } from '../../utils/product'
import { countUnreadChats, hasUnreadChat } from '../../utils/chat'
import { UnreadChatBadge } from '../../components/orders/OrderParts'

export default function Overview() {
  useDocumentTitle('Admin')
  const { orders, loading, error } = useAllOrders()
  const products = useAsync(adminListProducts, [])
  const messages = useAsync(adminListMessages, [])
  const { store } = useSettings()
  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} />

  const s = summarize(orders)
  const popular = popularProducts(orders, 5)
  const lowStock = (products.data || []).filter((p) => isLowStock(p) || (p.availability === 'out_of_stock' && p.status === 'active'))
  const unread = (messages.data || []).filter((m) => m.status === 'new').length
  const unreadChats = countUnreadChats(orders, 'admin')

  return (
    <div>
      <AdminHeader title="Overview" description="Your business at a glance. Numbers update live as orders come in." actions={<Button to="/admin/products/new">Add product</Button>} />
      {!store.whatsapp && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7E7C8] px-5 py-4 text-sm text-[#6A4A12]">
          <span><strong>Finish setup:</strong> add your WhatsApp number, email and social links so customers can reach you.</span>
          <Link to="/admin/settings" className="font-semibold underline">Open settings</Link>
        </div>
      )}
      {unreadChats > 0 && (
        <Link to="/admin/orders?status=messages" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-terracotta-dark px-5 py-4 text-sm text-white hover:bg-[#87503a]">
          <span className="flex items-center gap-2"><MessageCircle className="size-5" aria-hidden /><strong>{unreadChats} unread customer {unreadChats === 1 ? 'message' : 'messages'}</strong></span>
          <span className="font-semibold underline">Open</span>
        </Link>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total orders" value={s.total} icon={ShoppingCart} to="/admin/orders" />
        <StatCard label="Pending review" value={s.pending} icon={Clock} tone={s.pending ? 'terracotta' : 'white'} hint="Waiting for you to accept" to="/admin/orders?status=received" />
        <StatCard label="In progress" value={s.inProgress} icon={Hammer} to="/admin/orders?status=active" />
        <StatCard label="Completed" value={s.completed} icon={CheckCircle2} tone="sage" to="/admin/orders?status=delivered" />
        <StatCard label="Total sales" value={formatPrice(s.sales)} icon={Wallet} tone="ink" hint={`+ ${formatPrice(s.pipeline)} confirmed, not yet delivered`} />
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Recent orders" action={<Link to="/admin/orders" className="text-sm font-semibold text-terracotta-dark">View all</Link>}>
          {orders.length === 0 ? (
            <EmptyState title="No orders yet" description="New orders will appear here instantly." />
          ) : (
            <ul className="divide-y divide-beige">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <Link to={`/admin/orders/${o.id}`} className="flex items-center gap-4 py-3 hover:bg-cream/60">
                    <img src={o.items[0]?.image} alt="" className="size-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="flex min-w-0 items-center gap-2 text-sm font-semibold"><span className="truncate">{o.orderCode} · {o.customer.name}</span>{hasUnreadChat(o, 'admin') && <UnreadChatBadge label="New" />}</p>
                      <p className="truncate text-xs muted">{formatDate(o.createdAt)} · {o.items.map((i) => i.name).join(', ')}</p>
                    </div>
                    <span className="hidden text-sm font-semibold sm:block">{formatPrice(orderValue(o))}</span>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-6">
          <Panel title="Popular products">
            {popular.length === 0 ? <p className="text-sm muted">No sales data yet.</p> : (
              <ol className="space-y-3">
                {popular.map((p, i) => (
                  <li key={p.productId} className="flex items-center gap-3 text-sm">
                    <span className="w-4 font-semibold muted">{i + 1}</span>
                    <img src={p.image} alt="" className="size-9 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <span className="font-semibold">{p.units} sold</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel title="Low-stock alerts" action={<AlertTriangle className="size-4 text-terracotta-dark" />}>
            {lowStock.length === 0 ? <p className="text-sm muted">All good. No products running low.</p> : (
              <ul className="space-y-2.5">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link to={`/admin/products/${p.id}`} className="truncate font-semibold hover:underline">{p.name}</Link>
                    <span className={p.availability === 'out_of_stock' ? 'font-semibold text-danger' : 'text-terracotta-dark'}>{p.availability === 'out_of_stock' ? 'Sold out' : `${p.stock} left`}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Inbox" action={<Inbox className="size-4 muted" />}>
            <p className="text-sm">{unread ? <><strong>{unread}</strong> new message{unread > 1 ? 's' : ''} from the contact form.</> : 'No new messages.'}</p>
            <Link to="/admin/inbox" className="mt-2 inline-block text-sm font-semibold text-terracotta-dark">Open inbox</Link>
          </Panel>
        </div>
      </div>
    </div>
  )
}

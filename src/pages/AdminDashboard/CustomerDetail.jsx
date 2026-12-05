import { useParams } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import { AdminHeader, Panel, StatCard } from '../../components/admin/AdminUI'
import { OrderCard } from '../../components/orders/OrderParts'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { getUser } from '../../services/userService'
import { listOrdersForUser } from '../../services/orderService'
import { orderValue, countsAsSale } from '../../utils/analytics'
import { formatPrice, formatDate } from '../../utils/format'

export default function CustomerDetail() {
  const { uid } = useParams()
  const { data, loading, error, reload } = useAsync(() => Promise.all([getUser(uid), listOrdersForUser(uid)]), [uid])
  useDocumentTitle(data?.[0]?.name || 'Customer')
  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const [user, orders] = data
  if (!user) return <ErrorState title="Customer not found" message="This account has no profile." />

  const spent = orders.filter(countsAsSale).reduce((n, o) => n + orderValue(o), 0)
  const a = user.address || {}
  const address = [a.line1, a.city, a.province, a.postalCode].filter(Boolean).join(', ')

  return (
    <div>
      <AdminHeader back={{ to: '/admin/customers', label: 'Customers' }} title={user.name || 'No name'} description={`Customer since ${formatDate(user.createdAt)}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-6">
          <Panel title="Contact">
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3"><Mail className="size-4 text-terracotta-dark" aria-hidden /><a href={`mailto:${user.email}`} className="link-underline break-all">{user.email}</a></li>
              <li className="flex items-center gap-3"><Phone className="size-4 text-terracotta-dark" aria-hidden />{user.phone || 'Not given'}</li>
              <li className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-terracotta-dark" aria-hidden />{address || 'No saved address'}</li>
            </ul>
            {user.phone && <WhatsAppButton phone={user.phone} text={`Assalam o Alaikum ${user.name || ''},`} className="mt-5 w-full">Message on WhatsApp</WhatsAppButton>}
          </Panel>
          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Orders" value={orders.length} />
            <StatCard label="Spent" value={formatPrice(spent)} tone="sage" />
          </div>
        </div>
        <Panel title="Orders">
          {orders.length ? (
            <div className="space-y-3">{orders.map((o) => <OrderCard key={o.id} order={o} to={`/admin/orders/${o.id}`} />)}</div>
          ) : (
            <EmptyState title="No orders yet" description="This customer has not placed an order." />
          )}
        </Panel>
      </div>
    </div>
  )
}

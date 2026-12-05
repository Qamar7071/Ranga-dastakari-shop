import { useState } from 'react'
import { OrderCard } from '../../components/orders/OrderParts'
import { EmptyState, ErrorState, Skeleton } from '../../components/common/Feedback'
import { Tabs } from '../../components/common/Tabs'
import { Button } from '../../components/common/Button'
import { useMyOrders } from '../../hooks/useOrders'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { isActiveOrder } from '../../utils/orderStatus'

export default function Orders() {
  useDocumentTitle('My orders')
  const { orders, loading, error } = useMyOrders()
  const [tab, setTab] = useState('current')
  const current = orders.filter((o) => isActiveOrder(o.status))
  const previous = orders.filter((o) => !isActiveOrder(o.status))
  const list = tab === 'current' ? current : previous
  return (
    <div>
      <h1 className="display text-4xl sm:text-5xl">My orders</h1>
      <Tabs className="mt-6" value={tab} onChange={setTab} tabs={[{ id: 'current', label: 'Current', count: current.length }, { id: 'previous', label: 'Previous', count: previous.length }]} />
      <div className="mt-6">
        {error ? (
          <ErrorState message={error} />
        ) : loading ? (
          <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-48" /><Skeleton className="h-48" /></div>
        ) : list.length === 0 ? (
          <EmptyState title={tab === 'current' ? 'No current orders' : 'No previous orders yet'} description="Your orders will appear here." action={<Button to="/shop">Browse the shop</Button>} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">{list.map((o) => <OrderCard key={o.id} order={o} to={`/account/orders/${o.id}`} />)}</div>
        )}
      </div>
    </div>
  )
}

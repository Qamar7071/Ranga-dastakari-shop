import { Package, Heart, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { OrderCard } from '../../components/orders/OrderParts'
import { EmptyState, ErrorState, Skeleton } from '../../components/common/Feedback'
import { Button } from '../../components/common/Button'
import { useMyOrders } from '../../hooks/useOrders'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { isActiveOrder } from '../../utils/orderStatus'

export default function Overview() {
  useDocumentTitle('My account')
  const { displayName } = useAuth()
  const { orders, loading, error } = useMyOrders()
  const { count } = useWishlist()
  const active = orders.filter((o) => isActiveOrder(o.status))
  const stats = [
    { label: 'Active orders', value: active.length, icon: Package, to: '/account/orders' },
    { label: 'Orders placed', value: orders.length, icon: Sparkles, to: '/account/orders' },
    { label: 'Wishlist', value: count, icon: Heart, to: '/account/wishlist' },
  ]
  return (
    <div>
      <h1 className="display text-4xl sm:text-5xl">Assalam o Alaikum, <span className="accent text-terracotta-dark">{displayName.split(' ')[0]}</span></h1>
      <p className="mt-2 muted">Here is what is happening with your handmade pieces.</p>
      <div className="mt-8 grid grid-cols-3 gap-3">
        {stats.map(({ label, value, icon: Icon, to }) => (
          <Link key={label} to={to} className="card-surface p-4 transition-shadow hover:shadow-lg sm:p-5">
            <Icon className="size-5 text-terracotta-dark" aria-hidden />
            <p className="display mt-3 text-4xl">{loading ? '–' : value}</p>
            <p className="text-xs muted sm:text-sm">{label}</p>
          </Link>
        ))}
      </div>
      <h2 className="mb-4 mt-10 text-lg font-semibold">Active orders</h2>
      {error ? (
        <ErrorState message={error} />
      ) : loading ? (
        <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-48" /><Skeleton className="h-48" /></div>
      ) : active.length === 0 ? (
        <EmptyState title="No active orders" description="When you place an order, you can follow every step here." action={<div className="flex gap-3"><Button to="/shop">Shop now</Button><Button to="/customize" variant="outline">Design your own</Button></div>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((o) => <OrderCard key={o.id} order={o} to={`/account/orders/${o.id}`} />)}
        </div>
      )}
    </div>
  )
}

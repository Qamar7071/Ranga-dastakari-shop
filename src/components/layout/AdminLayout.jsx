import { useEffect, useState } from 'react'
import {
  LayoutDashboard, ShoppingCart, Package, Store, FolderTree, Users, Star, TicketPercent, Inbox, BarChart3, Settings,
} from 'lucide-react'
import DashboardLayout from './DashboardLayout'
import { useAdminManifest } from '../../hooks/useAdminManifest'
import { useAllOrders } from '../../hooks/useOrders'
import { hasUnreadChat } from '../../utils/chat'
import { useTitleBadge } from '../../hooks/useDocumentTitle'
import { subscribePendingArtistCount } from '../../services/artistService'

/** The owner's dashboard. Badges count orders that need attention and seller applications to review. */
export default function AdminLayout() {
  useAdminManifest()
  const { orders } = useAllOrders()
  const attention = orders.filter((o) => o.status === 'received' || hasUnreadChat(o, 'admin')).length
  const [pendingSellers, setPendingSellers] = useState(0)
  useEffect(() => subscribePendingArtistCount(setPendingSellers), [])
  useTitleBadge(attention + pendingSellers)

  const links = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, badge: attention, badgeLabel: `${attention} need attention` },
    { to: '/admin/sellers', label: 'Sellers', icon: Store, badge: pendingSellers, badgeLabel: `${pendingSellers} waiting for review` },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/reviews', label: 'Reviews', icon: Star },
    { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
    { to: '/admin/inbox', label: 'Inbox', icon: Inbox },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ]
  return <DashboardLayout label="Admin" links={links} />
}

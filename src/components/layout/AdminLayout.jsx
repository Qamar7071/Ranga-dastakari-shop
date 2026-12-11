import {
  LayoutDashboard, ShoppingCart, Package, FolderTree, Users, Star, TicketPercent, Inbox, BarChart3, Settings,
} from 'lucide-react'
import DashboardLayout from './DashboardLayout'
import { useAdminManifest } from '../../hooks/useAdminManifest'
import { useAllOrders } from '../../hooks/useOrders'
import { hasUnreadChat } from '../../utils/chat'
import { useTitleBadge } from '../../hooks/useDocumentTitle'

/** The owner's dashboard. The Orders badge counts orders that need attention. */
export default function AdminLayout() {
  useAdminManifest()
  const { orders } = useAllOrders()
  const attention = orders.filter((o) => o.status === 'received' || hasUnreadChat(o, 'admin')).length
  useTitleBadge(attention)

  const links = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, badge: attention, badgeLabel: `${attention} need attention` },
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

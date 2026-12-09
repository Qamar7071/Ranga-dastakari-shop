import { LayoutDashboard, Package, Heart, UserRound, ShoppingBag } from 'lucide-react'
import DashboardLayout from './DashboardLayout'
import { IconLink } from '../ui/Button'
import { useBag } from '../../context/BagContext'
import { useMyOrders } from '../../hooks/useOrders'
import { countUnreadChats } from '../../utils/chat'

/** Buyer dashboard: orders, wishlist and profile. */
export default function AccountLayout() {
  const { orders } = useMyOrders()
  const { count } = useBag()
  const unread = countUnreadChats(orders, 'customer')
  const links = [
    { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/account/orders', label: 'My orders', icon: Package, badge: unread, badgeLabel: `${unread} new ${unread === 1 ? 'reply' : 'replies'}` },
    { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
    { to: '/account/profile', label: 'Profile', icon: UserRound },
  ]
  return <DashboardLayout label="Buyer" links={links} actions={<IconLink to="/bag" label="Cart" icon={ShoppingBag} badge={count} />} />
}

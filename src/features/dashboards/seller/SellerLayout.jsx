import { LayoutDashboard, Store, Package } from 'lucide-react'
import DashboardLayout from '../../../components/layout/DashboardLayout'

const LINKS = [
  { to: '/seller', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seller/products', label: 'My products', icon: Package },
  { to: '/seller/profile', label: 'Shop profile', icon: Store },
]

/** Seller dashboard shell. Orders and custom requests join here in a later phase. */
export default function SellerLayout() {
  return <DashboardLayout label="Seller" links={LINKS} />
}

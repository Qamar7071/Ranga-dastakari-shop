import { Clock, Ban } from 'lucide-react'
import { Notice } from '../../../components/ui/Feedback'

/** Shown instead of product tools until the owner approves the shop (or while it is suspended). */
export function NotApprovedNotice({ status, className = '' }) {
  if (status === 'suspended') {
    return <Notice tone="danger" icon={Ban} className={className}>Your shop is suspended, so you cannot add or edit products, and your products are hidden from buyers.</Notice>
  }
  return <Notice tone="warn" icon={Clock} className={className}>You can add products as soon as our team approves your shop. Until then, complete your shop profile.</Notice>
}

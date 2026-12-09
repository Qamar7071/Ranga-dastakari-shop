import { Clock, CheckCircle2, Ban } from 'lucide-react'

/** How each artist-profile status is shown to the seller and to the owner. */
export const SELLER_STATUS = {
  pending: { label: 'Under review', tone: 'amber', icon: Clock },
  approved: { label: 'Approved', tone: 'green', icon: CheckCircle2 },
  suspended: { label: 'Suspended', tone: 'danger', icon: Ban },
}

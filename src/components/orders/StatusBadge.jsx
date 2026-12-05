import { Badge } from '../common/Badge'
import { statusLabel, statusTone } from '../../utils/orderStatus'

export function StatusBadge({ status }) {
  return <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
}

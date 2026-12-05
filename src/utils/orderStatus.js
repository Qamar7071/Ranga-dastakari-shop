export const ORDER_FLOW = [
  { id: 'received', label: 'Order Received', description: 'We have your order and will review it shortly.' },
  { id: 'confirmed', label: 'Confirmed', description: 'Final price agreed. Your piece is booked in.' },
  { id: 'designing', label: 'Designing', description: 'Choosing yarn, colours and planning the pattern.' },
  { id: 'making', label: 'Making', description: 'Being crocheted by hand, stitch by stitch.' },
  { id: 'quality_check', label: 'Quality Check', description: 'Checked for loose ends, shape and finish.' },
  { id: 'dispatched', label: 'Dispatched', description: 'Packed with care and on its way to you.' },
  { id: 'delivered', label: 'Delivered', description: 'Enjoy your handmade piece!' },
]

export const SIDE_STATUSES = {
  rejected: { id: 'rejected', label: 'Rejected', description: 'We could not take this order.' },
  cancelled: { id: 'cancelled', label: 'Cancelled', description: 'This order was cancelled.' },
}

export const ALL_STATUSES = [...ORDER_FLOW, ...Object.values(SIDE_STATUSES)]

export function statusLabel(id) {
  return ALL_STATUSES.find((s) => s.id === id)?.label || id
}

export function statusIndex(id) {
  return ORDER_FLOW.findIndex((s) => s.id === id)
}

export const isClosed = (status) => ['delivered', 'rejected', 'cancelled'].includes(status)
export const isActiveOrder = (status) => !isClosed(status)

const ADMIN_TRANSITIONS = {
  received: ['confirmed', 'rejected', 'cancelled'],
  confirmed: ['designing', 'making', 'cancelled'],
  designing: ['making', 'cancelled'],
  making: ['quality_check', 'cancelled'],
  quality_check: ['dispatched', 'cancelled'],
  dispatched: ['delivered'],
  delivered: [],
  rejected: [],
  cancelled: [],
}

/** Statuses a role may move an order to from its current status. */
export function nextStatuses(status, role = 'customer') {
  if (role === 'admin') return ADMIN_TRANSITIONS[status] || []
  return status === 'received' ? ['cancelled'] : []
}

export function canTransition(from, to, role) {
  return nextStatuses(from, role).includes(to)
}

/** Stock has been reserved once an order passes "received". */
export const stockReserved = (status) =>
  ['confirmed', 'designing', 'making', 'quality_check', 'dispatched', 'delivered'].includes(status)

export function statusTone(status) {
  if (status === 'delivered') return 'sage'
  if (status === 'rejected' || status === 'cancelled') return 'danger'
  if (status === 'received') return 'terracotta'
  return 'ink'
}

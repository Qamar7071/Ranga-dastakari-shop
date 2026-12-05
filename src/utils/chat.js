const millis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : t instanceof Date ? t.getTime() : 0)

/**
 * True when the other side wrote last and `viewer` ('admin' or 'customer') has not opened the
 * chat since. Reads the order's chat summary (order.chat), so lists need no extra reads.
 */
export function hasUnreadChat(order, viewer) {
  const c = order?.chat
  if (!c?.lastBy || c.lastBy === viewer) return false
  const last = millis(c.lastAt)
  const seen = millis(viewer === 'admin' ? c.adminSeenAt : c.customerSeenAt)
  return last > 0 && seen < last
}

/** Number of orders with an unread message for `viewer`. */
export const countUnreadChats = (orders, viewer) => orders.filter((o) => hasUnreadChat(o, viewer)).length

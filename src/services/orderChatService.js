import { collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from '../firebase/config'

/**
 * Chat between a customer and the owner about one order: orders/{orderId}/messages.
 * The order itself keeps a small summary (order.chat) so lists can show "new message" badges
 * without reading every conversation:
 *   chat.lastAt, chat.lastBy ('customer' | 'admin'), chat.lastText,
 *   chat.adminSeenAt, chat.customerSeenAt
 */

const messagesCol = (orderId) => collection(db, 'orders', orderId, 'messages')
const millis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : 0)

export function subscribeOrderMessages(orderId, cb, onError) {
  return onSnapshot(
    query(messagesCol(orderId), orderBy('createdAt', 'asc')),
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }), pending: d.metadata.hasPendingWrites }))
      cb(list.sort((a, b) => millis(a.createdAt) - millis(b.createdAt)))
    },
    onError,
  )
}

/** Sends a message and updates the order's chat summary in one atomic write. */
export async function sendOrderMessage(order, { text, sender, senderName }) {
  const clean = text.trim().slice(0, 1000)
  if (!clean) return
  const batch = writeBatch(db)
  batch.set(doc(messagesCol(order.id)), { text: clean, sender, senderName: senderName.slice(0, 80) || 'Customer', createdAt: serverTimestamp() })
  batch.update(doc(db, 'orders', order.id), {
    'chat.lastAt': serverTimestamp(),
    'chat.lastBy': sender,
    'chat.lastText': clean.replace(/\s+/g, ' ').slice(0, 140),
    [sender === 'admin' ? 'chat.adminSeenAt' : 'chat.customerSeenAt']: serverTimestamp(),
  })
  await batch.commit()
}

/** Records that `viewer` ('admin' or 'customer') has read the conversation. */
export function markChatSeen(order, viewer) {
  return updateDoc(doc(db, 'orders', order.id), { [viewer === 'admin' ? 'chat.adminSeenAt' : 'chat.customerSeenAt']: serverTimestamp() })
}

export { hasUnreadChat } from '../utils/chat'

import {
  collection, doc, onSnapshot, query, where, orderBy, setDoc, updateDoc, getDoc, getDocs,
  serverTimestamp, Timestamp, arrayUnion, increment, runTransaction,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { stockReserved } from '../utils/orderStatus'

const ordersCol = () => collection(db, 'orders')
const withId = (d) => ({ id: d.id, ...d.data() })
const byNewest = (a, b) => (b.createdAt?.seconds ?? Infinity) - (a.createdAt?.seconds ?? Infinity)

export const newOrderId = () => doc(ordersCol()).id

export async function createOrder(id, order) {
  await setDoc(doc(db, 'orders', id), {
    ...order,
    status: 'received',
    statusHistory: [{ status: 'received', at: Timestamp.now(), note: 'Order placed', by: 'customer' }],
    rejectionReason: '',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return id
}

export function subscribeMyOrders(uid, cb, onError) {
  return onSnapshot(
    query(ordersCol(), where('userId', '==', uid)),
    (snap) => cb(snap.docs.map(withId).sort(byNewest)),
    onError,
  )
}

export function subscribeOrder(id, cb, onError) {
  return onSnapshot(doc(db, 'orders', id), (snap) => cb(snap.exists() ? withId(snap) : null), onError)
}

export async function cancelOrderByCustomer(order, note = 'Cancelled by customer') {
  await updateDoc(doc(db, 'orders', order.id), {
    status: 'cancelled',
    statusHistory: arrayUnion({ status: 'cancelled', at: Timestamp.now(), note, by: 'customer' }),
    updatedAt: serverTimestamp(),
  })
}

// ---------------- admin ----------------

export function subscribeAllOrders(cb, onError) {
  return onSnapshot(
    query(ordersCol(), orderBy('createdAt', 'desc')),
    (snap) => cb(snap.docs.map(withId)),
    onError,
  )
}

export async function listOrdersForUser(uid) {
  const snap = await getDocs(query(ordersCol(), where('userId', '==', uid)))
  return snap.docs.map(withId).sort(byNewest)
}

const historyEntry = (status, note = '') => ({ status, at: Timestamp.now(), note, by: 'admin' })

/**
 * Accept an order: set the final price, move to "confirmed", reserve stock for
 * ready-made items, bump product popularity and count coupon usage. All in one
 * transaction so the numbers can never drift apart.
 */
export async function confirmOrder(order, { finalPrice, note = '' }) {
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, 'orders', order.id)
    const fresh = await tx.get(orderRef)
    if (!fresh.exists() || fresh.data().status !== 'received') throw new Error('This order is no longer awaiting confirmation.')

    const qtyByProduct = {}
    order.items.forEach((i) => { qtyByProduct[i.productId] = (qtyByProduct[i.productId] || 0) + i.qty })
    const productRefs = Object.keys(qtyByProduct).map((id) => doc(db, 'products', id))
    const productSnaps = await Promise.all(productRefs.map((r) => tx.get(r)))
    let couponSnap = null
    const couponRef = order.pricing?.couponCode ? doc(db, 'coupons', order.pricing.couponCode) : null
    if (couponRef) couponSnap = await tx.get(couponRef)

    productSnaps.forEach((snap) => {
      if (!snap.exists()) return
      const p = snap.data()
      const qty = qtyByProduct[snap.id]
      const update = { popularity: increment(qty) }
      if (order.type === 'ready' && typeof p.stock === 'number' && p.availability === 'in_stock') {
        const left = Math.max(0, p.stock - qty)
        update.stock = left
        if (left === 0) update.availability = 'out_of_stock'
      }
      tx.update(snap.ref, update)
    })
    if (couponSnap?.exists()) tx.update(couponRef, { usedCount: increment(1) })

    tx.update(orderRef, {
      status: 'confirmed',
      'pricing.finalPrice': Number(finalPrice),
      'pricing.priceNote': note,
      'pricing.priceConfirmedAt': serverTimestamp(),
      statusHistory: arrayUnion(historyEntry('confirmed', note || `Final price confirmed`)),
      updatedAt: serverTimestamp(),
    })
  })
}

export async function rejectOrder(order, reason) {
  await updateDoc(doc(db, 'orders', order.id), {
    status: 'rejected',
    rejectionReason: reason,
    statusHistory: arrayUnion(historyEntry('rejected', reason)),
    updatedAt: serverTimestamp(),
  })
}

/** Move an order along its flow. Cancelling after confirmation restores stock. */
export async function advanceOrder(order, to, { note = '', trackingNo } = {}) {
  const orderRef = doc(db, 'orders', order.id)
  const base = {
    status: to,
    statusHistory: arrayUnion(historyEntry(to, note)),
    updatedAt: serverTimestamp(),
  }
  if (trackingNo !== undefined) base['delivery.trackingNo'] = trackingNo

  if (to === 'cancelled' && order.type === 'ready' && stockReserved(order.status)) {
    await runTransaction(db, async (tx) => {
      const qtyByProduct = {}
      order.items.forEach((i) => { qtyByProduct[i.productId] = (qtyByProduct[i.productId] || 0) + i.qty })
      const snaps = await Promise.all(Object.keys(qtyByProduct).map((id) => tx.get(doc(db, 'products', id))))
      snaps.forEach((snap) => {
        if (!snap.exists()) return
        const p = snap.data()
        if (typeof p.stock !== 'number') return
        const update = { stock: p.stock + qtyByProduct[snap.id] }
        if (p.availability === 'out_of_stock') update.availability = 'in_stock'
        tx.update(snap.ref, update)
      })
      tx.update(orderRef, base)
    })
    return
  }
  await updateDoc(orderRef, base)
}

export async function setPaymentStatus(order, status) {
  await updateDoc(doc(db, 'orders', order.id), { 'payment.status': status, updatedAt: serverTimestamp() })
}

/** Customer: "I sent the advance", with the transaction ID from their Easypaisa or bank app. */
export async function submitAdvance(order, { method, tid }) {
  await updateDoc(doc(db, 'orders', order.id), {
    'payment.status': 'advance_submitted',
    'payment.advanceMethod': method,
    'payment.advanceTid': tid.trim(),
    'payment.advanceSubmittedAt': serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function saveAdminNote(order, adminNote) {
  await updateDoc(doc(db, 'orders', order.id), { adminNote, updatedAt: serverTimestamp() })
}

export async function getOrder(id) {
  const snap = await getDoc(doc(db, 'orders', id))
  return snap.exists() ? withId(snap) : null
}

import {
  collection, doc, getDocs, query, where, limit, setDoc, deleteDoc, serverTimestamp, runTransaction,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const col = () => collection(db, 'reviews')
const withId = (d) => ({ id: d.id, ...d.data() })
const byNewest = (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)

export const reviewId = (orderId, productId) => `${orderId}_${productId}`

export async function listApprovedReviews(productId) {
  const snap = await getDocs(query(col(), where('productId', '==', productId), where('approved', '==', true)))
  return snap.docs.map(withId).sort(byNewest)
}

/** Approved reviews for many products (a shop page). Firestore "in" takes at most 30 values per query. */
export async function listApprovedReviewsFor(productIds, max = 12) {
  const ids = [...new Set(productIds)]
  const chunks = []
  for (let i = 0; i < ids.length; i += 30) chunks.push(ids.slice(i, i + 30))
  const snaps = await Promise.all(chunks.map((c) => getDocs(query(col(), where('productId', 'in', c), where('approved', '==', true)))))
  return snaps.flatMap((s) => s.docs.map(withId)).sort(byNewest).slice(0, max)
}

export async function listLatestApproved(count = 8) {
  const snap = await getDocs(query(col(), where('approved', '==', true), limit(40)))
  return snap.docs.map(withId).sort(byNewest).slice(0, count)
}

export async function listMyReviews(uid) {
  const snap = await getDocs(query(col(), where('userId', '==', uid)))
  return snap.docs.map(withId)
}

export async function createReview({ order, item, user, userName, rating, title, text }) {
  await setDoc(doc(db, 'reviews', reviewId(order.id, item.productId)), {
    productId: item.productId,
    productName: item.name,
    orderId: order.id,
    userId: user.uid,
    userName,
    rating,
    title: title.trim(),
    text: text.trim(),
    approved: false,
    isDemo: false,
    createdAt: serverTimestamp(),
  })
}

// ---- admin ----
export async function adminListReviews() {
  const snap = await getDocs(col())
  return snap.docs.map(withId).sort(byNewest)
}

async function setApproval(review, approved) {
  await runTransaction(db, async (tx) => {
    const reviewRef = doc(db, 'reviews', review.id)
    const productRef = doc(db, 'products', review.productId)
    const [r, p] = await Promise.all([tx.get(reviewRef), tx.get(productRef)])
    if (!r.exists()) throw new Error('Review not found.')
    const wasApproved = r.data().approved === true
    if (wasApproved === approved) return
    if (p.exists()) {
      const { ratingAvg = 0, ratingCount = 0 } = p.data()
      const rating = r.data().rating
      let count = ratingCount
      let total = ratingAvg * ratingCount
      if (approved) { count += 1; total += rating } else { count = Math.max(0, count - 1); total = Math.max(0, total - rating) }
      tx.update(productRef, { ratingCount: count, ratingAvg: count ? Math.round((total / count) * 10) / 10 : 0 })
    }
    tx.update(reviewRef, { approved })
  })
}

export const approveReview = (review) => setApproval(review, true)
export const hideReview = (review) => setApproval(review, false)

export async function deleteReview(review) {
  if (review.approved) await hideReview(review)
  await deleteDoc(doc(db, 'reviews', review.id))
}

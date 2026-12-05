import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

export function subscribeWishlist(uid, cb, onError) {
  return onSnapshot(doc(db, 'wishlists', uid), (snap) => cb(snap.exists() ? snap.data().productIds || [] : []), onError)
}

export async function saveWishlist(uid, productIds) {
  await setDoc(doc(db, 'wishlists', uid), { productIds: [...new Set(productIds)].slice(0, 200), updatedAt: serverTimestamp() })
}

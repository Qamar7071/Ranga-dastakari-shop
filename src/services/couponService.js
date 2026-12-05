import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

export const normalizeCode = (code = '') => code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')

export async function getCoupon(code) {
  const id = normalizeCode(code)
  if (!id) return null
  const snap = await getDoc(doc(db, 'coupons', id))
  return snap.exists() ? { id: snap.id, code: snap.id, ...snap.data() } : null
}

// ---- admin ----
export async function adminListCoupons() {
  const snap = await getDocs(collection(db, 'coupons'))
  return snap.docs.map((d) => ({ id: d.id, code: d.id, ...d.data() }))
}

export async function saveCoupon(code, data, isNew) {
  const id = normalizeCode(code)
  const payload = { ...data, updatedAt: serverTimestamp() }
  if (isNew) Object.assign(payload, { usedCount: 0, isDemo: false, createdAt: serverTimestamp() })
  await setDoc(doc(db, 'coupons', id), payload, { merge: !isNew })
  return id
}

export async function deleteCoupon(code) {
  await deleteDoc(doc(db, 'coupons', code))
}

import { collection, doc, getDoc, getDocs, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

const emptyAddress = { line1: '', city: '', province: '', postalCode: '' }

export async function createUserProfile(uid, { name, email, phone = '' }) {
  await setDoc(doc(db, 'users', uid), {
    name,
    email,
    phone,
    address: emptyAddress,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export function subscribeUserProfile(uid, cb, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

export async function updateUserProfile(uid, { name, phone, address }, existing, email) {
  const clean = {
    name: name.trim(),
    phone: (phone || '').trim(),
    address: { ...emptyAddress, ...address },
  }
  if (!existing) {
    await setDoc(doc(db, 'users', uid), { ...clean, email, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  } else {
    await updateDoc(doc(db, 'users', uid), { ...clean, updatedAt: serverTimestamp() })
  }
}

// ---- admin ----
export async function adminListUsers() {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getUser(uid) {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

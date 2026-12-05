import { collection, doc, addDoc, setDoc, getDocs, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

const byNewest = (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)

export async function sendMessage({ name, email, phone, subject, message }) {
  await addDoc(collection(db, 'messages'), {
    name: name.trim(),
    email: email.trim(),
    phone: (phone || '').trim(),
    subject,
    message: message.trim(),
    status: 'new',
    createdAt: serverTimestamp(),
  })
}

/** Returns 'subscribed' or 'exists'. Doc id = email key, so duplicates are refused by the rules. */
export async function subscribeNewsletter(email) {
  const clean = email.trim().toLowerCase()
  const key = clean.replace(/[^a-z0-9]/g, '_')
  try {
    await setDoc(doc(db, 'newsletter', key), { email: clean, createdAt: serverTimestamp() })
    return 'subscribed'
  } catch (err) {
    if (err?.code === 'permission-denied') return 'exists'
    throw err
  }
}

// ---- admin ----
export async function adminListMessages() {
  const snap = await getDocs(collection(db, 'messages'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byNewest)
}

export const setMessageStatus = (id, status) => updateDoc(doc(db, 'messages', id), { status })
export const deleteMessage = (id) => deleteDoc(doc(db, 'messages', id))

export async function adminListSubscribers() {
  const snap = await getDocs(collection(db, 'newsletter'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byNewest)
}

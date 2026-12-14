import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

export const SETTINGS_DOCS = ['store', 'pricing', 'catalog', 'payments']

export function subscribeSettings(cb, onError) {
  const unsubs = SETTINGS_DOCS.map((name) =>
    onSnapshot(doc(db, 'settings', name), (snap) => cb(name, snap.exists() ? snap.data() : null), onError),
  )
  return () => unsubs.forEach((u) => u())
}

export async function saveSettings(name, data) {
  await setDoc(doc(db, 'settings', name), { ...data, updatedAt: serverTimestamp() })
}

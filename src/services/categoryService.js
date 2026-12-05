import { collection, doc, getDocs, query, where, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

const col = () => collection(db, 'categories')
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name)

export async function listCategories({ activeOnly = true } = {}) {
  const q = activeOnly ? query(col(), where('active', '==', true)) : col()
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byOrder)
}

export async function saveCategory(id, data) {
  if (id) {
    await updateDoc(doc(db, 'categories', id), { ...data, updatedAt: serverTimestamp() })
    return id
  }
  const ref = doc(col())
  await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  return ref.id
}

export const newCategoryId = () => doc(col()).id

export async function createCategoryWithId(id, data) {
  await setDoc(doc(db, 'categories', id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

export async function deleteCategory(id) {
  await deleteDoc(doc(db, 'categories', id))
}

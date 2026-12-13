import {
  collection, doc, getDoc, getDocs, query, where, limit, setDoc, updateDoc, deleteDoc, onSnapshot,
  serverTimestamp, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const productsCol = () => collection(db, 'products')
const withId = (d) => ({ id: d.id, ...d.data() })

export async function listActiveProducts() {
  const snap = await getDocs(query(productsCol(), where('status', '==', 'active')))
  return snap.docs.map(withId)
}

/** Live list of active products, so the owner's edits show in the shop straight away. */
export function subscribeActiveProducts(cb, onError) {
  return onSnapshot(query(productsCol(), where('status', '==', 'active')), (snap) => cb(snap.docs.map(withId)), onError)
}

export async function getProductBySlug(slug) {
  const snap = await getDocs(query(productsCol(), where('slug', '==', slug), where('status', '==', 'active'), limit(1)))
  return snap.empty ? null : withId(snap.docs[0])
}

export async function getProduct(id) {
  const snap = await getDoc(doc(db, 'products', id))
  return snap.exists() ? withId(snap) : null
}

// ---- admin ----
export async function adminListProducts() {
  const snap = await getDocs(productsCol())
  return snap.docs.map(withId)
}

export const newProductId = () => doc(productsCol()).id

export async function isSlugTaken(slug, exceptId) {
  const snap = await getDocs(query(productsCol(), where('slug', '==', slug), limit(2)))
  return snap.docs.some((d) => d.id !== exceptId)
}

export async function saveProduct(id, data, isNew) {
  const ref = doc(db, 'products', id)
  if (isNew) {
    await setDoc(ref, {
      ...data,
      featured: data.featured === true,
      popularity: 0,
      ratingAvg: 0,
      ratingCount: 0,
      isDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  } else {
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
  }
}

export async function deleteProduct(product) {
  await deleteDoc(doc(db, 'products', product.id))
  const { deleteFile } = await import('./storageService')
  await Promise.all((product.images || []).map((img) => deleteFile(img.path)))
}

/**
 * Removes every document flagged isDemo (products, reviews, coupons). Sample categories stay,
 * because the owner's products may use them, but lose their sample photo: the shop then shows a
 * photo of one of the owner's own products in that category instead.
 */
export async function deleteDemoData() {
  let removed = 0
  for (const name of ['products', 'reviews', 'coupons']) {
    const snap = await getDocs(query(collection(db, name), where('isDemo', '==', true)))
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db)
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
      await batch.commit()
    }
    removed += snap.size
  }
  const cats = await getDocs(query(collection(db, 'categories'), where('isDemo', '==', true)))
  const batch = writeBatch(db)
  cats.docs.filter((d) => String(d.data().image || '').startsWith('/demo/')).forEach((d) => batch.update(d.ref, { image: '' }))
  await batch.commit()
  return removed
}

import { collection, doc, onSnapshot, query, setDoc, updateDoc, where, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'

/** Seller (artist) profiles: artistProfiles/{uid}. Status is pending, approved or suspended. */
export const ARTIST_STATUSES = ['pending', 'approved', 'suspended']

const image = (v) => (v?.url ? { url: v.url, path: v.path || '' } : null)
const clean = ({ displayName = '', city = '', bio = '', story = '', categories = [], avatar = null, banner = null }) => ({
  displayName: displayName.trim().slice(0, 60),
  city: city.trim().slice(0, 80),
  bio: bio.trim().slice(0, 600),
  story: story.trim().slice(0, 2000),
  categories: [...new Set(categories)].slice(0, 10),
  avatar: image(avatar),
  banner: image(banner),
})

export async function createArtistProfile(uid, fields) {
  await setDoc(doc(db, 'artistProfiles', uid), {
    ...clean(fields),
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateArtistProfile(uid, fields) {
  await updateDoc(doc(db, 'artistProfiles', uid), { ...clean(fields), updatedAt: serverTimestamp() })
}

export function subscribeArtistProfile(uid, cb, onError) {
  return onSnapshot(
    doc(db, 'artistProfiles', uid),
    (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

/** Approved shops, public. Used to show seller names, pages and to hide products of suspended shops. */
export function subscribeApprovedArtists(cb, onError) {
  return onSnapshot(
    query(collection(db, 'artistProfiles'), where('status', '==', 'approved')),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

// ---- admin ----
export function subscribeAllArtists(cb, onError) {
  return onSnapshot(
    collection(db, 'artistProfiles'),
    (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribePendingArtistCount(cb) {
  return onSnapshot(
    query(collection(db, 'artistProfiles'), where('status', '==', 'pending')),
    (snap) => cb(snap.size),
    () => cb(0),
  )
}

export async function setArtistStatus(uid, status) {
  if (!ARTIST_STATUSES.includes(status)) throw new Error('Unknown status.')
  await updateDoc(doc(db, 'artistProfiles', uid), { status, reviewedAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  updateProfile, EmailAuthProvider, reauthenticateWithCredential, updatePassword,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import { createUserProfile } from './userService'
import { createArtistProfile } from './artistService'

/**
 * Owner (admin) access comes from either:
 *  - the custom claim { admin: true }, set with `npm run set-admin`, or
 *  - a document admins/{uid}, created by the owner in the Firebase console.
 * The security rules block every client write to admins/, so a customer can never grant it to
 * themselves; the rules make the same check on every read and write.
 */
export async function hasOwnerAccess(user, { refresh = false } = {}) {
  if (!user) return false
  const token = await user.getIdTokenResult(refresh)
  if (token.claims.admin === true) return true
  try {
    return (await getDoc(doc(db, 'admins', user.uid))).exists()
  } catch {
    return false
  }
}

/**
 * Creates the account and its profile. A seller also gets an artist profile, always 'pending':
 * only the owner can approve it (the rules enforce both).
 */
let signingUp = false
/** True while register() runs, so guest-only routes keep the sign-up page open until it finishes. */
export const isSigningUp = () => signingUp

export async function register({ name, email, phone, password, role = 'buyer', shopName = '', city = '' }) {
  signingUp = true
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(cred.user, { displayName: name.trim() })
    await createUserProfile(cred.user.uid, { name: name.trim(), email: email.trim().toLowerCase(), phone: phone?.trim() || '', role })
    if (role === 'seller') await createArtistProfile(cred.user.uid, { displayName: shopName, city })
    return cred.user
  } finally {
    signingUp = false
  }
}

export const login = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password)
export const logout = () => signOut(auth)
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())

export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser
  if (!user?.email) throw new Error('Not signed in.')
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, currentPassword))
  await updatePassword(user, newPassword)
}

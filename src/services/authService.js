import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  updateProfile, EmailAuthProvider, reauthenticateWithCredential, updatePassword,
} from 'firebase/auth'
import { auth } from '../firebase/config'
import { createUserProfile } from './userService'

export async function register({ name, email, phone, password }) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(cred.user, { displayName: name.trim() })
  await createUserProfile(cred.user.uid, { name: name.trim(), email: email.trim().toLowerCase(), phone: phone?.trim() || '' })
  return cred.user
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

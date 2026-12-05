#!/usr/bin/env node
/**
 * Give (or remove) admin rights. Admin is a Firebase Auth custom claim, so it can
 * only be set from a trusted machine with the Admin SDK, never from the website.
 *
 *   node scripts/set-admin.mjs owner@email.com --key ./service-account.json
 *   node scripts/set-admin.mjs owner@email.com --key ./service-account.json --revoke
 *   node scripts/set-admin.mjs owner@email.com --emulator
 *
 * The person must register on the site first. After running, they sign out and in
 * again (or press "Refresh access" on the admin page) to pick up the new claim.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const args = process.argv.slice(2)
const email = args.find((a) => !a.startsWith('--') && a.includes('@'))
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined }
const revoke = args.includes('--revoke')

if (!email) {
  console.error('Usage: node scripts/set-admin.mjs owner@email.com --key ./service-account.json [--revoke]')
  process.exit(1)
}

if (args.includes('--emulator')) {
  process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099'
  initializeApp({ projectId: 'demo-rang-o-dastakari' })
} else {
  const keyPath = opt('key') || process.env.GOOGLE_APPLICATION_CREDENTIALS
  if (!keyPath) {
    console.error('Pass --key ./service-account.json (download it from Firebase console → Project settings → Service accounts).')
    process.exit(1)
  }
  const key = JSON.parse(readFileSync(resolve(keyPath), 'utf8'))
  initializeApp({ credential: cert(key), projectId: key.project_id })
}

try {
  const auth = getAuth()
  const user = await auth.getUserByEmail(email)
  const claims = { ...(user.customClaims || {}) }
  if (revoke) delete claims.admin
  else claims.admin = true
  await auth.setCustomUserClaims(user.uid, claims)
  console.log(`${revoke ? 'Removed admin rights from' : 'Granted admin rights to'} ${email} (uid ${user.uid}).`)
  console.log('They need to sign out and back in (or press "Refresh access") for it to take effect.')
  process.exit(0)
} catch (err) {
  console.error(err.code === 'auth/user-not-found' ? `No account for ${email}. Ask them to register on the site first.` : err)
  process.exit(1)
}

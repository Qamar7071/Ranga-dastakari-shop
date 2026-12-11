import { auth, usingEmulators } from '../firebase/config'

/**
 * Talks to the website's own server function /api/order-alert (see api/_lib/orderAlert.js),
 * which emails the owner about new orders. Local runs use the emulators, whose sign-in tokens
 * the real Firestore does not accept, so nothing is sent from there.
 */

async function post(body) {
  const token = await auth.currentUser?.getIdToken()
  if (!token) return { ok: false, reason: 'signed-out' }
  const res = await fetch('/api/order-alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    keepalive: true, // finishes even though the page moves on to the success screen
  })
  const data = await res.json().catch(() => null)
  return data && typeof data === 'object' ? data : { ok: false, reason: res.status === 404 ? 'no-server' : 'server-error' }
}

/** Fire and forget after an order is placed: a failed alert never troubles the customer. */
export function notifyOwnerOfOrder(orderId) {
  if (usingEmulators) return
  post({ orderId }).catch(() => {})
}

/** Owner only: sends a test email and returns { ok, reason, detail } to show on screen. */
export async function sendTestOrderAlert() {
  if (usingEmulators) return { ok: false, reason: 'local' }
  try {
    return await post({ test: true })
  } catch {
    return { ok: false, reason: 'network' }
  }
}

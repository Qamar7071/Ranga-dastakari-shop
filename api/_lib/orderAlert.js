/**
 * New-order email alerts for the owner.
 *
 * The browser that placed the order calls POST /api/order-alert with its Firebase ID token.
 * We read the order from Firestore *with that same token*, so Firestore's security rules do the
 * checking: only the customer who placed the order (or the owner) can read it, and a forged
 * token is refused. Only a fresh order still in "received" is announced, then the email goes out
 * through Resend (https://resend.com). The owner can also send a test email from Admin > Settings.
 *
 * Configuration (Vercel > Settings > Environment Variables):
 *   RESEND_API_KEY      the Resend API key (keep it secret; never in a VITE_ variable)
 *   ORDER_ALERT_EMAIL   where alerts go (with Resend's free sender, the email you signed up with)
 *   ORDER_ALERT_FROM    optional sender, default "Rang-o-Dastakari <onboarding@resend.dev>"
 *   SITE_URL            optional, e.g. https://your-shop.vercel.app (default: the address the order came from)
 *   VITE_FIREBASE_PROJECT_ID (already set for the website) or FIREBASE_PROJECT_ID
 *
 * Everything here is plain functions with fetch passed in, so it can be tested without a network.
 */

export const MAX_ORDER_AGE_MS = 15 * 60 * 1000
const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/

/** Turns a Firestore REST value ({ stringValue: 'x' }, { mapValue: … }, …) into plain JavaScript. */
export function fromFirestore(value) {
  if (!value || typeof value !== 'object') return null
  if ('stringValue' in value) return value.stringValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return Number(value.doubleValue)
  if ('booleanValue' in value) return value.booleanValue
  if ('timestampValue' in value) return value.timestampValue
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(fromFirestore)
  if ('mapValue' in value) return fieldsToObject(value.mapValue.fields)
  if ('referenceValue' in value) return value.referenceValue
  return null
}

export const fieldsToObject = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, fromFirestore(v)]))

/** A just-placed order: still "received" and created in the last few minutes. */
export function isFreshOrder(order, now = Date.now()) {
  const created = Date.parse(order?.createdAt || '')
  if (order?.status !== 'received' || !Number.isFinite(created)) return false
  const age = now - created
  return age >= -60_000 && age <= MAX_ORDER_AGE_MS
}

/** The uid inside a Firebase ID token. Not trusted on its own: Firestore checks the token when we use it. */
export function tokenPayload(token) {
  try {
    const part = token.split('.')[1]
    return JSON.parse(Buffer.from(part.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
  } catch {
    return {}
  }
}

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const oneLine = (s, max = 80) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max)
const rs = (n) => `Rs ${Math.round(Number(n) || 0).toLocaleString('en-US')}`
const PAYMENT = { cod: 'Cash on delivery', whatsapp: 'Confirm on WhatsApp', easypaisa: 'Easypaisa', bank: 'Bank transfer' }
const paymentLine = (p = {}) => {
  const via = PAYMENT[p.method] || oneLine(p.method, 40)
  const pct = Number(p.advancePercent)
  return p.plan === 'advance' && pct > 0 ? `${pct}% advance by ${via}, rest on delivery` : via
}

/** Subject, plain text and HTML for the owner's "new order" email. Customer text is escaped. */
export function buildOrderEmail(order, { orderId, siteUrl, storeName = 'Rang-o-Dastakari' }) {
  const items = Array.isArray(order.items) ? order.items : []
  const custom = items.find((i) => i?.customization)?.customization || null
  const link = `${siteUrl}/admin/orders/${encodeURIComponent(orderId)}`
  const total = order.pricing?.estimatedTotal
  const kind = order.type === 'custom' ? 'custom order' : 'order'
  const d = order.delivery || {}
  const itemLine = (i) => {
    const opts = [i.sizeLabel, ...(Array.isArray(i.colors) ? i.colors : [])].filter(Boolean)
    return `${Number(i.qty) || 1} × ${oneLine(i.name, 120)}${opts.length ? ` (${opts.map((o) => oneLine(o, 40)).join(', ')})` : ''}: ${rs(i.lineTotal)}`
  }
  const rows = [
    ['Order', oneLine(order.orderCode, 40)],
    ['Customer', oneLine(order.customer?.name)],
    ['Phone', oneLine(order.customer?.phone || d.phone, 40)],
    ['Email', oneLine(order.customer?.email, 120)],
    ['Deliver to', [d.address, d.city, d.province].map((x) => oneLine(x, 120)).filter(Boolean).join(', ')],
    ['Payment', paymentLine(order.payment)],
    ['Estimated total', `${rs(total)} (you confirm the final price)`],
  ].filter(([, v]) => v)
  const extras = [
    custom?.text && ['Name / text', oneLine(custom.text, 120)],
    custom?.instructions && ['Instructions', String(custom.instructions).slice(0, 1000)],
    d.notes && ['Delivery notes', String(d.notes).slice(0, 500)],
  ].filter(Boolean)

  const subject = `New ${kind} ${oneLine(order.orderCode, 40)} · ${rs(total)} · ${oneLine(order.customer?.name, 40)}`
  const text = [
    `A new ${kind} has arrived at ${storeName}.`,
    '',
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Items:',
    ...items.map((i) => `- ${itemLine(i)}`),
    ...(extras.length ? ['', ...extras.map(([k, v]) => `${k}: ${v}`)] : []),
    '',
    `Open the order: ${link}`,
  ].join('\n')

  const cell = 'padding:6px 12px 6px 0;vertical-align:top'
  const html = `<!doctype html><html><body style="margin:0;background:#FBF7F0;font-family:Arial,Helvetica,sans-serif;color:#3B2A20">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
  <p style="margin:0 0 6px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#A8523A">${escapeHtml(storeName)}</p>
  <h1 style="margin:0 0 18px;font-size:22px">New ${escapeHtml(kind)} ${escapeHtml(oneLine(order.orderCode, 40))}</h1>
  <table style="border-collapse:collapse;font-size:14px;margin-bottom:16px">${rows.map(([k, v]) => `<tr><td style="${cell};color:#716156">${escapeHtml(k)}</td><td style="${cell};font-weight:600">${escapeHtml(v)}</td></tr>`).join('')}</table>
  <p style="margin:0 0 6px;font-weight:600;font-size:14px">Items</p>
  <ul style="margin:0 0 16px;padding-left:18px;font-size:14px">${items.map((i) => `<li style="margin:4px 0">${escapeHtml(itemLine(i))}</li>`).join('')}</ul>
  ${extras.map(([k, v]) => `<p style="margin:0 0 10px;font-size:14px"><span style="color:#716156">${escapeHtml(k)}:</span> ${escapeHtml(v)}</p>`).join('')}
  <p style="margin:22px 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#A8523A;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:600">Open the order</a></p>
  <p style="margin:0;font-size:12px;color:#716156">You get this email because order alerts are turned on for your shop.</p>
</div></body></html>`
  return { subject, text, html, replyTo: order.customer?.email || undefined }
}

export function buildTestEmail({ siteUrl, storeName = 'Rang-o-Dastakari' }) {
  const link = `${siteUrl}/admin/orders`
  return {
    subject: `Test: order alerts for ${storeName} are working`,
    text: `This is a test. When a customer places an order, you will get an email like this with the order details.\n\nOrders: ${link}`,
    html: `<p style="font-family:Arial,Helvetica,sans-serif">This is a test. When a customer places an order, you will get an email like this with the order details.</p><p style="font-family:Arial,Helvetica,sans-serif"><a href="${escapeHtml(link)}">Open your orders</a></p>`,
  }
}

// FIRESTORE_EMULATOR_HOST (e.g. 127.0.0.1:8080) is only for local testing against the emulator.
const docUrl = (projectId, path, emulatorHost) =>
  `${emulatorHost ? `http://${emulatorHost}` : 'https://firestore.googleapis.com'}/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${path}`

async function readDoc(fetchFn, projectId, path, token, emulatorHost) {
  const r = await fetchFn(docUrl(projectId, path, emulatorHost), { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) })
  if (!r.ok) return { status: r.status }
  const json = await r.json()
  return { status: 200, data: fieldsToObject(json.fields) }
}

// Warm server instances remember which orders they already announced (Resend's idempotency key covers the rest).
const announced = new Set()

/**
 * The request handler, independent of Vercel: returns { status, body }.
 * @param {{ method: string, authorization?: string, body?: any, siteUrl: string }} req
 * @param {{ env: object, fetch: Function, now?: number }} deps
 */
export async function handleOrderAlert(req, { env, fetch: fetchFn, now = Date.now() }) {
  if (req.method !== 'POST') return { status: 405, body: { ok: false, reason: 'method' } }
  const token = String(req.authorization || '').replace(/^Bearer\s+/i, '').trim()
  if (!token) return { status: 401, body: { ok: false, reason: 'signed-out' } }
  const body = req.body && typeof req.body === 'object' ? req.body : {}
  const projectId = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID
  const storeName = env.ORDER_ALERT_STORE_NAME || 'Rang-o-Dastakari'
  if (!projectId) return { status: 503, body: { ok: false, reason: 'not-configured', detail: 'The Firebase project id is missing on the server.' } }

  let email
  let idempotencyKey
  if (body.test === true) {
    // Test email: only the owner. Firestore checks the token; admins/{uid} is readable only by that uid or an admin.
    const { user_id: userId, sub, admin: adminClaim } = tokenPayload(token)
    const uid = userId || sub
    if (!uid || !ID_PATTERN.test(uid)) return { status: 401, body: { ok: false, reason: 'signed-out' } }
    const r = await readDoc(fetchFn, projectId, `admins/${uid}`, token, env.FIRESTORE_EMULATOR_HOST)
    const isAdmin = r.status === 200 || (r.status === 404 && adminClaim === true)
    if (r.status === 401) return { status: 401, body: { ok: false, reason: 'signed-out' } }
    if (!isAdmin) return { status: 403, body: { ok: false, reason: 'not-owner' } }
    email = buildTestEmail({ siteUrl: req.siteUrl, storeName })
  } else {
    const orderId = String(body.orderId || '')
    if (!ID_PATTERN.test(orderId)) return { status: 400, body: { ok: false, reason: 'bad-request' } }
    if (announced.has(orderId)) return { status: 200, body: { ok: true, duplicate: true } }
    const r = await readDoc(fetchFn, projectId, `orders/${orderId}`, token, env.FIRESTORE_EMULATOR_HOST)
    if (r.status === 401) return { status: 401, body: { ok: false, reason: 'signed-out' } }
    if (r.status !== 200) return { status: 404, body: { ok: false, reason: 'not-found' } }
    if (!isFreshOrder(r.data, now)) return { status: 409, body: { ok: false, reason: 'not-new' } }
    email = buildOrderEmail(r.data, { orderId, siteUrl: req.siteUrl, storeName })
    idempotencyKey = `order-alert-${orderId}`
  }

  if (!env.RESEND_API_KEY || !env.ORDER_ALERT_EMAIL) {
    return { status: 503, body: { ok: false, reason: 'not-configured', detail: 'RESEND_API_KEY or ORDER_ALERT_EMAIL is not set in Vercel.' } }
  }
  const sent = await fetchFn('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: env.ORDER_ALERT_FROM || `${storeName} <onboarding@resend.dev>`,
      to: env.ORDER_ALERT_EMAIL.split(',').map((s) => s.trim()).filter(Boolean),
      subject: email.subject,
      text: email.text,
      html: email.html,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(10000),
  })
  if (!sent.ok) {
    const detail = await sent.json().then((j) => j?.message || j?.name || '').catch(() => '')
    return { status: 502, body: { ok: false, reason: 'email-failed', detail: String(detail).slice(0, 300) } }
  }
  if (body.orderId) announced.add(String(body.orderId))
  return { status: 200, body: { ok: true } }
}

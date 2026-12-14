import { describe, it, expect, vi } from 'vitest'
import { fromFirestore, isFreshOrder, buildOrderEmail, handleOrderAlert, tokenPayload } from '../../api/_lib/orderAlert.js'

const NOW = Date.parse('2026-12-11T10:00:00Z')
const env = { VITE_FIREBASE_PROJECT_ID: 'demo-shop', RESEND_API_KEY: 're_test', ORDER_ALERT_EMAIL: 'owner@example.com' }

// A fake ID token: only the payload matters here (Firestore is what verifies real tokens).
const fakeToken = (payload) => `x.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.y`

/** Firestore REST shape for an order document. */
function orderDoc({ status = 'received', createdAt = '2026-12-11T09:58:00Z', name = 'Ayesha <b>Khan</b>' } = {}) {
  return {
    fields: {
      orderCode: { stringValue: 'RD-ABC123' },
      status: { stringValue: status },
      type: { stringValue: 'ready' },
      createdAt: { timestampValue: createdAt },
      customer: { mapValue: { fields: { name: { stringValue: name }, phone: { stringValue: '03001234567' }, email: { stringValue: 'ayesha@example.com' } } } },
      payment: { mapValue: { fields: { method: { stringValue: 'cod' } } } },
      pricing: { mapValue: { fields: { estimatedTotal: { integerValue: '4250' } } } },
      delivery: { mapValue: { fields: { address: { stringValue: '12 Mall Road' }, city: { stringValue: 'Lahore' }, notes: { stringValue: '' } } } },
      items: { arrayValue: { values: [{ mapValue: { fields: {
        name: { stringValue: 'Lilac Frock' }, qty: { integerValue: '1' }, sizeLabel: { stringValue: '0–6 months' },
        colors: { arrayValue: { values: [{ stringValue: 'Lilac' }] } }, lineTotal: { integerValue: '4000' }, customization: { nullValue: null },
      } } }] } },
    },
  }
}

/** A fetch stand-in: Firestore answers with `firestore`, Resend with `resend`. Records every call. */
function fakeFetch({ firestore = { status: 200, json: orderDoc() }, resend = { status: 200, json: { id: 'em_1' } } } = {}) {
  return vi.fn(async (url, init = {}) => {
    const r = String(url).startsWith('https://api.resend.com') ? resend : firestore
    return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.json, init }
  })
}

const call = (body, opts = {}) => {
  const fetch = opts.fetch || fakeFetch(opts)
  const req = { method: 'POST', authorization: `Bearer ${opts.token || fakeToken({ user_id: 'cust1' })}`, body, siteUrl: 'https://shop.example' }
  return handleOrderAlert(req, { env: opts.env || env, fetch, now: NOW }).then((res) => ({ res, fetch }))
}

describe('order alert helpers', () => {
  it('reads Firestore REST values', () => {
    expect(fromFirestore({ integerValue: '42' })).toBe(42)
    expect(fromFirestore({ arrayValue: { values: [{ stringValue: 'a' }, { booleanValue: true }] } })).toEqual(['a', true])
    expect(fromFirestore({ mapValue: { fields: { x: { nullValue: null } } } })).toEqual({ x: null })
  })
  it('only treats recent orders still in "received" as new', () => {
    expect(isFreshOrder({ status: 'received', createdAt: '2026-12-11T09:50:00Z' }, NOW)).toBe(true)
    expect(isFreshOrder({ status: 'received', createdAt: '2026-12-11T09:30:00Z' }, NOW)).toBe(false)
    expect(isFreshOrder({ status: 'confirmed', createdAt: '2026-12-11T09:59:00Z' }, NOW)).toBe(false)
    expect(isFreshOrder({ status: 'received' }, NOW)).toBe(false)
  })
  it('reads the uid from a token payload and survives junk', () => {
    expect(tokenPayload(fakeToken({ user_id: 'u1' })).user_id).toBe('u1')
    expect(tokenPayload('not-a-token')).toEqual({})
  })
  it('builds an email with the order details and escapes what the customer typed', () => {
    const order = { ...Object.fromEntries(Object.entries(orderDoc().fields).map(([k, v]) => [k, fromFirestore(v)])) }
    const email = buildOrderEmail(order, { orderId: 'o1', siteUrl: 'https://shop.example' })
    expect(email.subject).toContain('RD-ABC123')
    expect(email.subject).toContain('Rs 4,250')
    expect(email.text).toContain('1 × Lilac Frock (0–6 months, Lilac): Rs 4,000')
    expect(email.text).toContain('https://shop.example/admin/orders/o1')
    expect(email.html).not.toContain('<b>Khan</b>')
    expect(email.html).toContain('&lt;b&gt;Khan&lt;/b&gt;')
    expect(email.replyTo).toBe('ayesha@example.com')
    expect(email.text).toContain('Cash on delivery')
    const advance = buildOrderEmail({ ...order, payment: { plan: 'advance', method: 'easypaisa', advancePercent: 50, status: 'unpaid' } }, { orderId: 'o1', siteUrl: 'https://shop.example' })
    expect(advance.text).toContain('50% advance by Easypaisa, rest on delivery')
  })
})

describe('POST /api/order-alert', () => {
  it('emails the owner about a new order, reading it with the caller’s own token', async () => {
    const { res, fetch } = await call({ orderId: 'order-1' })
    expect(res).toEqual({ status: 200, body: { ok: true } })
    const [fsUrl, fsInit] = fetch.mock.calls[0]
    expect(fsUrl).toBe('https://firestore.googleapis.com/v1/projects/demo-shop/databases/(default)/documents/orders/order-1')
    expect(fsInit.headers.Authorization).toMatch(/^Bearer x\./)
    const [mailUrl, mailInit] = fetch.mock.calls[1]
    expect(mailUrl).toBe('https://api.resend.com/emails')
    expect(mailInit.headers['Idempotency-Key']).toBe('order-alert-order-1')
    const sent = JSON.parse(mailInit.body)
    expect(sent.to).toEqual(['owner@example.com'])
    expect(sent.from).toBe('Rang-o-Dastakari <onboarding@resend.dev>')
  })
  it('sends nothing for the same order twice from a warm server', async () => {
    const { res, fetch } = await call({ orderId: 'order-1' })
    expect(res.body).toMatchObject({ ok: true, duplicate: true })
    expect(fetch).not.toHaveBeenCalled()
  })
  it('refuses callers without a token', async () => {
    const res = await handleOrderAlert({ method: 'POST', body: { orderId: 'o2' }, siteUrl: '' }, { env, fetch: fakeFetch(), now: NOW })
    expect(res.status).toBe(401)
  })
  it('sends nothing when Firestore will not show the order to this caller', async () => {
    const { res, fetch } = await call({ orderId: 'someone-elses' }, { firestore: { status: 403, json: {} } })
    expect(res).toMatchObject({ status: 404 })
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it('sends nothing when the token is rejected', async () => {
    const { res } = await call({ orderId: 'o3' }, { firestore: { status: 401, json: {} } })
    expect(res.status).toBe(401)
  })
  it('sends nothing for an old or already handled order', async () => {
    const { res, fetch } = await call({ orderId: 'old-1' }, { firestore: { status: 200, json: orderDoc({ createdAt: '2026-12-10T10:00:00Z' }) } })
    expect(res.status).toBe(409)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
  it('rejects bad order ids without calling anything', async () => {
    const { res, fetch } = await call({ orderId: '../admins/x' })
    expect(res.status).toBe(400)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('says so when email is not set up yet', async () => {
    const { res } = await call({ orderId: 'o4' }, { env: { VITE_FIREBASE_PROJECT_ID: 'demo-shop' } })
    expect(res).toMatchObject({ status: 503, body: { reason: 'not-configured' } })
  })
  it('reports a failed send with Resend’s message', async () => {
    const { res } = await call({ orderId: 'o5' }, { resend: { status: 403, json: { message: 'You can only send testing emails to your own email address' } } })
    expect(res).toMatchObject({ status: 502, body: { reason: 'email-failed', detail: expect.stringContaining('own email') } })
  })
  it('lets the owner send a test email, and nobody else', async () => {
    const owner = await call({ test: true }, { token: fakeToken({ user_id: 'owner1' }), firestore: { status: 200, json: { fields: { role: { stringValue: 'owner' } } } } })
    expect(owner.res.status).toBe(200)
    expect(owner.fetch.mock.calls[0][0]).toContain('/documents/admins/owner1')
    expect(JSON.parse(owner.fetch.mock.calls[1][1].body).subject).toContain('Test')

    const customer = await call({ test: true }, { token: fakeToken({ user_id: 'cust1' }), firestore: { status: 404, json: {} } })
    expect(customer.res).toMatchObject({ status: 403, body: { reason: 'not-owner' } })
    expect(customer.fetch).toHaveBeenCalledTimes(1)

    const claimOwner = await call({ test: true }, { token: fakeToken({ user_id: 'owner2', admin: true }), firestore: { status: 404, json: {} } })
    expect(claimOwner.res.status).toBe(200)
  })
})

import { handleOrderAlert } from './_lib/orderAlert.js'

/** Vercel function: POST /api/order-alert. See api/_lib/orderAlert.js for how it is checked and configured. */
export default async function handler(req, res) {
  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  const site = process.env.SITE_URL || `https://${req.headers.host || ''}`
  try {
    const { status, body: out } = await handleOrderAlert(
      { method: req.method, authorization: req.headers.authorization, body, siteUrl: site.replace(/\/+$/, '') },
      { env: process.env, fetch },
    )
    res.status(status).json(out)
  } catch (e) {
    console.error('order-alert failed', e)
    res.status(500).json({ ok: false, reason: 'server-error' })
  }
}

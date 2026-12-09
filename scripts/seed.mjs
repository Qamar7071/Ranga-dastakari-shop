#!/usr/bin/env node
/**
 * Seed Firestore with the demo catalogue.
 *
 *   npm run seed:emulator             local Emulator Suite: catalogue + test users + sample orders/reviews/coupon
 *   npm run seed -- --key ./service-account.json   a real Firebase project: categories + Sample products + default settings
 *
 * Options: --force   overwrite existing demo documents (otherwise the script stops if products exist)
 *
 * Test users and sample orders are only ever created on the emulator. On a real project the
 * script refuses to create them, so no fake accounts, orders or reviews reach your live store.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore'
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_REVIEWS, DEMO_SELLERS } from './demo-data.mjs'
import { DEFAULT_SETTINGS } from '../src/utils/constants.js'
import { estimatePrice, shippingFor } from '../src/utils/pricing.js'

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined }

const EMULATOR = flag('emulator')
const FORCE = flag('force')
const DEMO_PROJECT = 'demo-rang-o-dastakari'

export const TEST_USERS = {
  admin: { email: 'admin@rangodastakari.test', password: 'Admin#12345', name: 'Studio Owner (test)' },
  customer: { email: 'customer@rangodastakari.test', password: 'Customer#12345', name: 'Ayesha Khan (test)', phone: '03001234567' },
  seller: { email: 'seller@rangodastakari.test', password: 'Seller#12345', name: 'Hina Malik (test)', phone: '03111234567' },
}

function init() {
  if (EMULATOR) {
    process.env.METADATA_SERVER_DETECTION = 'none' // no Google Cloud metadata lookups locally
    process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080'
    process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099'
    process.env.FIREBASE_STORAGE_EMULATOR_HOST ||= '127.0.0.1:9199'
    initializeApp({ projectId: DEMO_PROJECT })
    return DEMO_PROJECT
  }
  const keyPath = opt('key') || process.env.GOOGLE_APPLICATION_CREDENTIALS
  if (!keyPath) {
    console.error('Pass --key ./service-account.json (or set GOOGLE_APPLICATION_CREDENTIALS). Use --emulator for local testing.')
    process.exit(1)
  }
  const key = JSON.parse(readFileSync(resolve(keyPath), 'utf8'))
  initializeApp({ credential: cert(key), projectId: key.project_id })
  return key.project_id
}

const projectId = init()
const db = getFirestore()
const now = () => FieldValue.serverTimestamp()

async function seedCatalog() {
  const existing = await db.collection('products').limit(1).get()
  if (!existing.empty && !FORCE) {
    console.log('Products already exist. Re-run with --force to overwrite the demo documents. Skipping catalogue.')
    return false
  }
  const batch = db.batch()
  DEMO_CATEGORIES.forEach(({ id, ...c }) => batch.set(db.doc(`categories/${id}`), { ...c, active: true, imagePath: '', isDemo: true, createdAt: now(), updatedAt: now() }))
  const cats = Object.fromEntries(DEMO_CATEGORIES.map((c) => [c.id, c]))
  DEMO_PRODUCTS.forEach(({ id, ...p }, i) =>
    batch.set(db.doc(`products/${id}`), {
      ...p,
      slug: id.replace(/^demo-/, ''),
      categoryName: cats[p.categoryId].name,
      categorySlug: cats[p.categoryId].slug,
      popularity: 0,
      ratingAvg: 0,
      ratingCount: 0,
      isDemo: true,
      createdAt: Timestamp.fromMillis(Date.now() - i * 3600_000),
      updatedAt: now(),
    }),
  )
  await batch.commit()
  console.log(`✓ ${DEMO_CATEGORIES.length} categories and ${DEMO_PRODUCTS.length} sample products`)
  return true
}

// Sample shops own the sample products. Runs every time: creates missing sample shops and gives
// any sample product without a seller its sample shop (older local data had none).
async function seedSellers() {
  const sellerOf = {}
  for (const { id, products, banner, ...shop } of DEMO_SELLERS) {
    const ref = db.doc(`artistProfiles/${id}`)
    if (FORCE || !(await ref.get()).exists) {
      await ref.set({ ...shop, avatar: null, banner: { url: banner, path: '' }, status: 'approved', isDemo: true, createdAt: now(), updatedAt: now() })
    }
    products.forEach((pid) => { sellerOf[pid] = { ownerId: id, sellerName: shop.displayName } })
  }
  let linked = 0
  for (const [pid, owner] of Object.entries(sellerOf)) {
    const ref = db.doc(`products/${pid}`)
    const snap = await ref.get()
    if (snap.exists && (FORCE || !snap.data().ownerId)) {
      await ref.update(owner)
      linked += 1
    }
  }
  console.log(`✓ ${DEMO_SELLERS.length} sample shops${linked ? ` (${linked} sample products linked to them)` : ''}`)
}

async function seedSettings() {
  for (const name of ['store', 'pricing', 'catalog']) {
    const ref = db.doc(`settings/${name}`)
    if ((await ref.get()).exists && !FORCE) continue
    await ref.set({ ...DEFAULT_SETTINGS[name], updatedAt: now() })
    console.log(`✓ settings/${name} (defaults: edit them in Admin → Settings)`)
  }
}

// ---------------- emulator only ----------------

async function ensureUser(auth, { email, password, name }) {
  try {
    return await auth.getUserByEmail(email)
  } catch {
    return auth.createUser({ email, password, displayName: name, emailVerified: true })
  }
}

async function seedEmulatorExtras() {
  if (!EMULATOR || !projectId.startsWith('demo-')) throw new Error('Refusing to create test users outside the emulator.')
  const auth = getAuth()
  const admin = await ensureUser(auth, TEST_USERS.admin)
  await auth.setCustomUserClaims(admin.uid, { admin: true })
  const customer = await ensureUser(auth, TEST_USERS.customer)
  const address = { line1: 'House 12, Street 4, Gulberg III', city: 'Lahore', province: 'Punjab', postalCode: '54660' }
  // Only create what is missing, so re-running keeps any edits made in the app.
  const setIfMissing = async (path, data) => {
    const ref = db.doc(path)
    if (FORCE || !(await ref.get()).exists) await ref.set(data)
  }
  await setIfMissing(`users/${admin.uid}`, { name: TEST_USERS.admin.name, email: TEST_USERS.admin.email, phone: '', address: { line1: '', city: '', province: '', postalCode: '' }, createdAt: now(), updatedAt: now() })
  await setIfMissing(`users/${customer.uid}`, { name: TEST_USERS.customer.name, email: TEST_USERS.customer.email, phone: TEST_USERS.customer.phone, address, createdAt: Timestamp.fromDate(monthsAgo(7)), updatedAt: now() })
  // A seller who has applied and is waiting for the owner to review the shop.
  const seller = await ensureUser(auth, TEST_USERS.seller)
  await setIfMissing(`users/${seller.uid}`, { name: TEST_USERS.seller.name, email: TEST_USERS.seller.email, phone: TEST_USERS.seller.phone, role: 'seller', address: { line1: '', city: 'Karachi', province: 'Sindh', postalCode: '' }, createdAt: now(), updatedAt: now() })
  await setIfMissing(`artistProfiles/${seller.uid}`, { displayName: 'Hina Loops (test shop)', city: 'Karachi', bio: 'Test seller for local development.', categories: ['baby-wear', 'amigurumi'], status: 'pending', createdAt: now(), updatedAt: now() })
  console.log(`✓ test admin    ${TEST_USERS.admin.email} / ${TEST_USERS.admin.password}  (custom claim admin: true)`)
  console.log(`✓ test customer ${TEST_USERS.customer.email} / ${TEST_USERS.customer.password}`)
  console.log(`✓ test seller   ${TEST_USERS.seller.email} / ${TEST_USERS.seller.password}  (pending review)`)

  await setIfMissing('coupons/WELCOME10', { type: 'percent', value: 10, minOrder: 2000, active: true, expiresAt: null, usageLimit: 0, usedCount: 0, isDemo: true, createdAt: now(), updatedAt: now() })
  console.log('✓ sample coupon WELCOME10 (10% off orders over Rs 2,000)')

  await seedSampleOrders(customer, address)
}

function monthsAgo(m, day = 12) {
  const d = new Date()
  d.setMonth(d.getMonth() - m, day)
  d.setHours(14, 30, 0, 0)
  return d
}

const FLOW = ['received', 'confirmed', 'designing', 'making', 'quality_check', 'dispatched', 'delivered']

async function seedSampleOrders(customer, address) {
  const existing = await db.collection('orders').where('userId', '==', customer.uid).limit(1).get()
  if (!existing.empty && !FORCE) return console.log('Sample orders already exist. Skipping.')
  const rules = DEFAULT_SETTINGS.pricing
  const store = DEFAULT_SETTINGS.store
  const byId = Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p]))
  // [productId, qty, monthsAgo, final status, sel]
  const plan = [
    ['demo-lilac-bow-frock', 1, 5, 'delivered', { sizeId: '3-6-months', colors: ['Lilac'] }],
    ['demo-name-garland', 1, 5, 'delivered', { sizeId: 'm', colors: ['Blush pink', 'Cream'], text: 'ZARA' }],
    ['demo-flower-bouquet', 1, 4, 'delivered', { sizeId: '9-stems', colors: ['Blush pink', 'White'] }],
    ['demo-name-keychains', 12, 4, 'delivered', { colors: ['Blush pink'], text: 'AMNA' }],
    ['demo-amigurumi-bears', 1, 3, 'delivered', { sizeId: 'small', colors: ['Cocoa brown', 'Cream'], text: 'A&H' }],
    ['demo-name-sweaters', 2, 3, 'rejected', { sizeId: 'adult-m', colors: ['Cream', 'Blush pink'], text: 'SARA' }],
    ['demo-landscape-wall-art', 1, 2, 'delivered', { sizeId: '25cm', colors: ['Sage green', 'Sky blue', 'Sunflower yellow'] }],
    ['demo-sunflower-pot', 2, 2, 'cancelled', { sizeId: 'single', colors: ['Sunflower yellow', 'Terracotta'] }],
    ['demo-fox-pixel-blanket', 1, 1, 'making', { sizeId: 'baby', colors: ['Pumpkin orange', 'Cream', 'Cocoa brown'] }],
    ['demo-name-garland', 1, 1, 'dispatched', { sizeId: 'l', colors: ['Sage green', 'Cream', 'Lilac'], text: 'AYESHA' }],
    ['demo-teal-granny-dress', 1, 0, 'confirmed', { sizeId: '6-12-months', colors: ['Teal', 'Cream', 'Blush pink'] }],
    ['demo-flower-bouquet', 1, 0, 'received', { sizeId: '5-stems', colors: ['Rose red', 'White'], text: 'Happy anniversary' }],
  ]
  const batch = db.batch()
  const deliveredIds = {}
  plan.forEach(([pid, qty, m, status, sel], i) => {
    const p = byId[pid]
    const product = { ...p, slug: pid.replace(/^demo-/, '') }
    const est = estimatePrice(product, { ...sel, qty }, rules)
    const custom = Boolean(sel.text) || p.availability !== 'in_stock'
    const shipping = shippingFor(est.total, store)
    // Spread across the month, but never in the future (recent orders land in the last few days).
    const created = new Date(Math.min(monthsAgo(m, 3 + i * 2).getTime(), Date.now() - (plan.length - i) * 86400_000))
    const at = (k) => Timestamp.fromMillis(created.getTime() + k * 86400_000)
    const ref = db.collection('orders').doc()
    let history
    if (status === 'rejected') history = [{ status: 'received', at: at(0), note: 'Order placed', by: 'customer' }, { status: 'rejected', at: at(1), note: 'Sorry, we are fully booked for winter sweaters this month.', by: 'admin' }]
    else if (status === 'cancelled') history = [{ status: 'received', at: at(0), note: 'Order placed', by: 'customer' }, { status: 'cancelled', at: at(0.2), note: 'Cancelled by customer', by: 'customer' }]
    else history = FLOW.slice(0, FLOW.indexOf(status) + 1).map((s, k) => ({ status: s, at: at(k * 1.5), note: k === 0 ? 'Order placed' : '', by: k === 0 ? 'customer' : 'admin' }))
    const confirmed = !['received', 'rejected', 'cancelled'].includes(status)
    batch.set(ref, {
      orderCode: `RD-SAMPLE-${String(i + 1).padStart(2, '0')}`,
      userId: customer.uid,
      customer: { name: TEST_USERS.customer.name, email: TEST_USERS.customer.email, phone: TEST_USERS.customer.phone },
      type: custom ? 'custom' : 'ready',
      productIds: [pid],
      items: [{
        productId: pid, name: p.name, image: p.images[0].url, size: est.size?.label || '', colors: sel.colors || [],
        material: est.material, qty: est.qty, unitPrice: est.unitPrice, lineTotal: est.total,
        customization: custom ? { occasion: p.occasions[0] || 'other', text: sel.text || '', instructions: '', referenceImage: null } : null,
      }],
      pricing: {
        subtotal: est.total, discount: 0, couponCode: '', shippingFee: shipping, estimatedTotal: est.total + shipping,
        finalPrice: confirmed ? est.total + shipping : null, priceNote: confirmed ? 'Price confirmed as estimated.' : '',
        currency: 'PKR', priceConfirmedAt: confirmed ? at(1) : null,
      },
      delivery: {
        name: TEST_USERS.customer.name, phone: TEST_USERS.customer.phone, address: address.line1, city: address.city,
        province: address.province, postalCode: address.postalCode, notes: '',
        estimatedFrom: at(8), estimatedTo: at(12), trackingNo: ['dispatched', 'delivered'].includes(status) ? `TCS-SAMPLE-${1000 + i}` : '',
      },
      payment: { method: i % 3 === 0 ? 'whatsapp' : 'cod', status: status === 'delivered' ? 'paid' : 'unpaid' },
      status,
      statusHistory: history,
      rejectionReason: status === 'rejected' ? history[1].note : '',
      adminNote: '',
      isDemo: true,
      createdAt: Timestamp.fromDate(created),
      updatedAt: history[history.length - 1].at,
    })
    if (status === 'delivered' && !deliveredIds[pid]) deliveredIds[pid] = ref.id
    if (confirmed) batch.update(db.doc(`products/${pid}`), { popularity: FieldValue.increment(qty) })
  })
  await batch.commit()
  console.log(`✓ ${plan.length} sample orders across the last 6 months`)

  // Approved sample reviews, tied to the delivered sample orders above.
  const totals = {}
  const rb = db.batch()
  DEMO_REVIEWS.forEach((r) => {
    const orderId = deliveredIds[r.productId]
    if (!orderId) return
    rb.set(db.doc(`reviews/${orderId}_${r.productId}`), {
      productId: r.productId, productName: byId[r.productId].name, orderId, userId: customer.uid, userName: 'Ayesha K.',
      rating: r.rating, title: r.title, text: r.text, approved: true, isDemo: true, createdAt: Timestamp.now(),
    })
    totals[r.productId] = r.rating
  })
  Object.entries(totals).forEach(([pid, rating]) => rb.update(db.doc(`products/${pid}`), { ratingAvg: rating, ratingCount: 1 }))
  await rb.commit()
  console.log(`✓ ${Object.keys(totals).length} sample reviews (marked Sample)`)
}

async function main() {
  console.log(`Seeding ${EMULATOR ? 'the local emulator' : `project "${projectId}"`}…`)
  if (!EMULATOR && projectId.startsWith('demo-')) {
    console.error('A demo- project only exists on the emulator. Use --emulator.')
    process.exit(1)
  }
  await seedCatalog()
  await seedSellers()
  await seedSettings()
  if (EMULATOR) await seedEmulatorExtras()
  else console.log('Real project: no test users, orders, reviews or coupons were created.')
  console.log('Done.')
}

main().then(() => process.exit(0)).catch((err) => {
  console.error(err)
  process.exit(1)
})

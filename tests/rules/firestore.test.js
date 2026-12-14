// Security rules tests. Run with: npm run test:rules (starts the emulators automatically).
import 'firebase/compat/firestore'
import { readFileSync } from 'node:fs'
import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, addDoc, writeBatch,
  serverTimestamp, Timestamp, arrayUnion,
} from 'firebase/firestore'

let env
const ALICE = { uid: 'alice', email: 'alice@example.com' }
const BOB = { uid: 'bob', email: 'bob@example.com' }

const alice = () => env.authenticatedContext(ALICE.uid, { email: ALICE.email }).firestore()
const bob = () => env.authenticatedContext(BOB.uid, { email: BOB.email }).firestore()
const admin = () => env.authenticatedContext('owner', { email: 'owner@example.com', admin: true }).firestore()
const guest = () => env.unauthenticatedContext().firestore()
// An owner made in the Firebase console: no claim, just a document admins/carol.
const carol = () => env.authenticatedContext('carol', { email: 'carol@example.com' }).firestore()

const emptyAddress = { line1: '', city: '', province: '', postalCode: '' }

function newOrder(uid = ALICE.uid, email = ALICE.email, overrides = {}) {
  return {
    orderCode: 'RD-261205-0001',
    userId: uid,
    customer: { name: 'Alice', email, phone: '03001234567' },
    type: 'custom',
    productIds: ['p1'],
    items: [{ productId: 'p1', name: 'Name Garland', qty: 1, unitPrice: 2300, lineTotal: 2300, customization: null }],
    pricing: { subtotal: 2300, discount: 0, couponCode: '', shippingFee: 250, estimatedTotal: 2550, finalPrice: null, priceNote: '', currency: 'PKR', priceConfirmedAt: null },
    delivery: { name: 'Alice', phone: '03001234567', address: 'House 1, Street 2', city: 'Lahore', province: 'Punjab', postalCode: '', notes: '', estimatedFrom: null, estimatedTo: null, trackingNo: '' },
    payment: { method: 'cod', status: 'unpaid' },
    status: 'received',
    statusHistory: [{ status: 'received', at: Timestamp.now(), note: 'Order placed', by: 'customer' }],
    rejectionReason: '',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  }
}

async function seed(path, data) {
  await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), path), data))
}

beforeAll(async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')
  env = await initializeTestEnvironment({
    projectId: 'demo-rang-o-dastakari',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host, port: Number(port) },
  })
})
afterAll(() => env?.cleanup())
beforeEach(() => env.clearFirestore())

describe('users', () => {
  it('a customer can create their own profile', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'users/alice'), { name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
  })
  it('a customer cannot give themselves an admin flag or the admin role', async () => {
    await assertFails(setDoc(doc(alice(), 'users/alice'), { name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress, role: 'admin', createdAt: serverTimestamp(), updatedAt: serverTimestamp() }))
    await seed('users/alice', { name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress })
    await assertFails(updateDoc(doc(alice(), 'users/alice'), { admin: true }))
    await assertFails(updateDoc(doc(alice(), 'users/alice'), { role: 'admin' }))
    await assertFails(updateDoc(doc(alice(), 'users/alice'), { email: 'other@example.com' }))
  })
  it('a customer can update their name, phone and address', async () => {
    await seed('users/alice', { name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress })
    await assertSucceeds(updateDoc(doc(alice(), 'users/alice'), { name: 'Alice K', phone: '03001234567', address: { ...emptyAddress, city: 'Lahore' }, updatedAt: serverTimestamp() }))
  })
  it('a customer cannot read or write another profile; the admin can read all', async () => {
    await seed('users/bob', { name: 'Bob', email: BOB.email, phone: '', address: emptyAddress })
    await assertFails(getDoc(doc(alice(), 'users/bob')))
    await assertFails(updateDoc(doc(alice(), 'users/bob'), { name: 'Hacked' }))
    await assertFails(getDocs(collection(alice(), 'users')))
    await assertSucceeds(getDocs(collection(admin(), 'users')))
  })
})

describe('owner via admins document', () => {
  it('nobody can make themselves owner from the site', async () => {
    await assertFails(setDoc(doc(alice(), 'admins/alice'), { role: 'owner' }))
    await assertFails(setDoc(doc(admin(), 'admins/alice'), { role: 'owner' }))
    await seed('admins/carol', { role: 'owner' })
    await assertFails(updateDoc(doc(carol(), 'admins/carol'), { role: 'boss' }))
    await assertFails(deleteDoc(doc(carol(), 'admins/carol')))
  })
  it('an owner can read only their own entry', async () => {
    await seed('admins/carol', { role: 'owner' })
    await assertSucceeds(getDoc(doc(carol(), 'admins/carol')))
    await assertFails(getDoc(doc(alice(), 'admins/carol')))
    await assertSucceeds(getDoc(doc(alice(), 'admins/alice')))
    await assertFails(getDoc(doc(guest(), 'admins/carol')))
  })
  it('an owner listed in admins/ gets the same rights as the admin claim', async () => {
    await seed('orders/o1', newOrder())
    await assertFails(setDoc(doc(carol(), 'categories/c1'), { name: 'Toys', slug: 'toys' }))
    await assertFails(getDoc(doc(carol(), 'orders/o1')))
    await seed('admins/carol', { role: 'owner' })
    await assertSucceeds(setDoc(doc(carol(), 'categories/c1'), { name: 'Toys', slug: 'toys' }))
    await assertSucceeds(getDoc(doc(carol(), 'orders/o1')))
    await assertSucceeds(getDocs(collection(carol(), 'orders')))
  })
})

describe('products, categories and settings', () => {
  beforeEach(async () => {
    await seed('products/live', { name: 'Live', status: 'active' })
    await seed('products/draft', { name: 'Draft', status: 'draft' })
  })
  it('anyone can read active products, not drafts', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'products/live')))
    await assertFails(getDoc(doc(guest(), 'products/draft')))
    await assertSucceeds(getDocs(query(collection(guest(), 'products'), where('status', '==', 'active'))))
    await assertFails(getDocs(collection(guest(), 'products')))
    await assertSucceeds(getDoc(doc(admin(), 'products/draft')))
  })
  it('only the admin can write catalogue and settings', async () => {
    await assertFails(updateDoc(doc(alice(), 'products/live'), { basePrice: 1 }))
    await assertFails(setDoc(doc(alice(), 'categories/x'), { name: 'X' }))
    await assertFails(setDoc(doc(alice(), 'settings/pricing'), { roundTo: 1 }))
    await assertSucceeds(updateDoc(doc(admin(), 'products/live'), { basePrice: 1 }))
    await assertSucceeds(setDoc(doc(admin(), 'settings/pricing'), { roundTo: 1 }))
    await assertFails(setDoc(doc(admin(), 'settings/secret'), { x: 1 }))
    await assertSucceeds(getDoc(doc(guest(), 'settings/pricing')))
  })
})

describe('coupons', () => {
  beforeEach(() => seed('coupons/SAVE10', { type: 'percent', value: 10, active: true }))
  it('a signed-in customer can look up one code but not list or edit coupons', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'coupons/SAVE10')))
    await assertFails(getDoc(doc(guest(), 'coupons/SAVE10')))
    await assertFails(getDocs(collection(alice(), 'coupons')))
    await assertFails(updateDoc(doc(alice(), 'coupons/SAVE10'), { value: 90 }))
    await assertSucceeds(getDocs(collection(admin(), 'coupons')))
  })
})

describe('orders', () => {
  it('a customer can place an order for themselves', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'orders/o1'), newOrder()))
  })
  it('a customer cannot place an order as someone else', async () => {
    await assertFails(setDoc(doc(alice(), 'orders/o1'), newOrder(BOB.uid, BOB.email)))
    await assertFails(setDoc(doc(guest(), 'orders/o1'), newOrder()))
  })
  it('a customer cannot set their own final price, status or payment', async () => {
    const o = newOrder()
    await assertFails(setDoc(doc(alice(), 'orders/o1'), { ...o, pricing: { ...o.pricing, finalPrice: 10 } }))
    await assertFails(setDoc(doc(alice(), 'orders/o1'), { ...o, status: 'confirmed' }))
    await assertFails(setDoc(doc(alice(), 'orders/o1'), { ...o, payment: { method: 'cod', status: 'paid' } }))
    await assertFails(setDoc(doc(alice(), 'orders/o1'), { ...o, adminNote: 'VIP' }))
  })
  it('customers only see their own orders', async () => {
    await seed('orders/o1', { ...newOrder(), createdAt: Timestamp.now() })
    await assertSucceeds(getDoc(doc(alice(), 'orders/o1')))
    await assertFails(getDoc(doc(bob(), 'orders/o1')))
    await assertSucceeds(getDocs(query(collection(alice(), 'orders'), where('userId', '==', 'alice'))))
    await assertFails(getDocs(collection(alice(), 'orders')))
    await assertSucceeds(getDocs(collection(admin(), 'orders')))
  })
  it('a customer cannot edit someone else\'s order', async () => {
    await seed('orders/o1', { ...newOrder(), createdAt: Timestamp.now() })
    await assertFails(updateDoc(doc(bob(), 'orders/o1'), { status: 'cancelled', statusHistory: arrayUnion({ status: 'cancelled', at: Timestamp.now(), note: '', by: 'customer' }), updatedAt: serverTimestamp() }))
  })
  it('a customer can cancel only while the order is received, and change nothing else', async () => {
    await seed('orders/o1', { ...newOrder(), createdAt: Timestamp.now() })
    await assertFails(updateDoc(doc(alice(), 'orders/o1'), { 'pricing.finalPrice': 1 }))
    await assertFails(updateDoc(doc(alice(), 'orders/o1'), { status: 'delivered', statusHistory: arrayUnion({ status: 'delivered', at: Timestamp.now(), note: '', by: 'customer' }) }))
    await assertSucceeds(updateDoc(doc(alice(), 'orders/o1'), { status: 'cancelled', statusHistory: arrayUnion({ status: 'cancelled', at: Timestamp.now(), note: 'Changed my mind', by: 'customer' }), updatedAt: serverTimestamp() }))
    await seed('orders/o2', { ...newOrder(), status: 'confirmed', createdAt: Timestamp.now() })
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), { status: 'cancelled', statusHistory: arrayUnion({ status: 'cancelled', at: Timestamp.now(), note: '', by: 'customer' }), updatedAt: serverTimestamp() }))
  })
  it('the admin can confirm with a final price; nobody can delete orders', async () => {
    await seed('orders/o1', { ...newOrder(), createdAt: Timestamp.now() })
    await assertSucceeds(updateDoc(doc(admin(), 'orders/o1'), { status: 'confirmed', 'pricing.finalPrice': 2600 }))
    await assertFails(deleteDoc(doc(alice(), 'orders/o1')))
    await assertFails(deleteDoc(doc(admin(), 'orders/o1')))
  })})

describe('order payments (advance by Easypaisa or bank)', () => {
  const advance = (pct = 50, method = 'easypaisa') => ({ plan: 'advance', method, advancePercent: pct, status: 'unpaid' })
  const confirmedAdvanceOrder = (payment = advance()) => ({
    ...newOrder(), createdAt: Timestamp.now(), status: 'confirmed', payment,
    pricing: { ...newOrder().pricing, finalPrice: 2600, priceConfirmedAt: Timestamp.now() },
  })
  const report = (tid = 'TX12345678', method = 'easypaisa') => ({
    'payment.status': 'advance_submitted', 'payment.advanceTid': tid, 'payment.advanceMethod': method,
    'payment.advanceSubmittedAt': serverTimestamp(), updatedAt: serverTimestamp(),
  })

  it('a customer can choose the advance plan, only at the share the owner set', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'orders/o1'), newOrder(ALICE.uid, ALICE.email, { payment: advance(50, 'bank') })))
    await assertSucceeds(setDoc(doc(alice(), 'orders/o2'), newOrder(ALICE.uid, ALICE.email, { payment: { plan: 'cod', method: 'cod', advancePercent: 0, status: 'unpaid' } })))
    await assertFails(setDoc(doc(alice(), 'orders/o3'), newOrder(ALICE.uid, ALICE.email, { payment: advance(10) })))
    await seed('settings/payments', { advancePercent: 30, allowCod: true })
    await assertSucceeds(setDoc(doc(alice(), 'orders/o4'), newOrder(ALICE.uid, ALICE.email, { payment: advance(30) })))
    await assertFails(setDoc(doc(alice(), 'orders/o5'), newOrder(ALICE.uid, ALICE.email, { payment: advance(50) })))
  })
  it('a new order cannot claim to be paid, or mix plans and methods', async () => {
    await assertFails(setDoc(doc(alice(), 'orders/o1'), newOrder(ALICE.uid, ALICE.email, { payment: { ...advance(), status: 'advance_paid' } })))
    await assertFails(setDoc(doc(alice(), 'orders/o2'), newOrder(ALICE.uid, ALICE.email, { payment: { ...advance(), method: 'cod' } })))
    await assertFails(setDoc(doc(alice(), 'orders/o3'), newOrder(ALICE.uid, ALICE.email, { payment: { plan: 'cod', method: 'easypaisa', advancePercent: 0, status: 'unpaid' } })))
    await assertFails(setDoc(doc(alice(), 'orders/o4'), newOrder(ALICE.uid, ALICE.email, { payment: { ...advance(), advanceTid: 'TX1234' } })))
  })
  it('after the price is confirmed, the customer can report the transaction ID and correct it', async () => {
    await seed('orders/o1', confirmedAdvanceOrder())
    await assertSucceeds(updateDoc(doc(alice(), 'orders/o1'), report()))
    await assertSucceeds(updateDoc(doc(alice(), 'orders/o1'), report('BANK-99887766', 'bank')))
    await assertFails(updateDoc(doc(bob(), 'orders/o1'), report()))
  })
  it('the customer cannot report before confirmation, mark it received, or touch anything else', async () => {
    await seed('orders/o1', { ...newOrder(), createdAt: Timestamp.now(), payment: advance() })
    await assertFails(updateDoc(doc(alice(), 'orders/o1'), report()))
    await seed('orders/o2', confirmedAdvanceOrder())
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), { ...report(), 'payment.status': 'advance_paid' }))
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), { ...report(), 'payment.advancePercent': 1 }))
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), { ...report(), 'pricing.finalPrice': 1 }))
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), report('x')))
    await assertFails(updateDoc(doc(alice(), 'orders/o2'), report('TX1234', 'cod')))
    await seed('orders/o3', confirmedAdvanceOrder({ ...advance(), status: 'advance_paid' }))
    await assertFails(updateDoc(doc(alice(), 'orders/o3'), report()))
    await seed('orders/o4', confirmedAdvanceOrder({ plan: 'cod', method: 'cod', advancePercent: 0, status: 'unpaid' }))
    await assertFails(updateDoc(doc(alice(), 'orders/o4'), report()))
    await seed('orders/o5', { ...confirmedAdvanceOrder(), status: 'cancelled' })
    await assertFails(updateDoc(doc(alice(), 'orders/o5'), report()))
  })
  it('only the owner marks the advance or the full amount as received', async () => {
    await seed('orders/o1', confirmedAdvanceOrder())
    await assertFails(updateDoc(doc(alice(), 'orders/o1'), { 'payment.status': 'paid', updatedAt: serverTimestamp() }))
    await assertSucceeds(updateDoc(doc(admin(), 'orders/o1'), { 'payment.status': 'advance_paid', updatedAt: serverTimestamp() }))
  })
  it('only the owner can save the payment account details', async () => {
    const details = { advancePercent: 50, allowCod: true, easypaisa: { title: 'Owner', number: '03001234567' }, bank: { bankName: '', title: '', account: '' } }
    await assertFails(setDoc(doc(alice(), 'settings/payments'), details))
    await assertSucceeds(setDoc(doc(admin(), 'settings/payments'), details))
    await assertSucceeds(getDoc(doc(guest(), 'settings/payments')))
  })
})

describe('order chat', () => {
  const placed = () => newOrder(ALICE.uid, ALICE.email, { createdAt: Timestamp.now(), updatedAt: Timestamp.now() })
  const msg = (sender, text = 'Can the letters be pink?') => ({ text, sender, senderName: sender === 'admin' ? 'Studio' : 'Alice', createdAt: serverTimestamp() })

  it('the customer and the owner can message on the order', async () => {
    await seed('orders/o1', placed())
    await assertSucceeds(addDoc(collection(alice(), 'orders/o1/messages'), msg('customer')))
    await assertSucceeds(addDoc(collection(admin(), 'orders/o1/messages'), msg('admin', 'Yes, any colour.')))
    await assertSucceeds(getDocs(collection(alice(), 'orders/o1/messages')))
    await assertSucceeds(getDocs(collection(admin(), 'orders/o1/messages')))
  })
  it('nobody else can read or write the chat, and nobody can pretend to be the owner', async () => {
    await seed('orders/o1', placed())
    await assertFails(getDocs(collection(bob(), 'orders/o1/messages')))
    await assertFails(getDocs(collection(guest(), 'orders/o1/messages')))
    await assertFails(addDoc(collection(bob(), 'orders/o1/messages'), msg('customer')))
    await assertFails(addDoc(collection(alice(), 'orders/o1/messages'), msg('admin')))
  })
  it('messages must be valid and cannot be edited; only the owner can delete', async () => {
    await seed('orders/o1', placed())
    await assertFails(addDoc(collection(alice(), 'orders/o1/messages'), msg('customer', '')))
    await assertFails(addDoc(collection(alice(), 'orders/o1/messages'), msg('customer', 'x'.repeat(1001))))
    await assertFails(addDoc(collection(alice(), 'orders/o1/messages'), { ...msg('customer'), createdAt: Timestamp.fromDate(new Date(2020, 0, 1)) }))
    await assertFails(addDoc(collection(alice(), 'orders/o1/messages'), { ...msg('customer'), extra: true }))
    await seed('orders/o1/messages/m1', { text: 'Hi', sender: 'customer', senderName: 'Alice', createdAt: Timestamp.now() })
    await assertFails(updateDoc(doc(alice(), 'orders/o1/messages/m1'), { text: 'Changed' }))
    await assertFails(deleteDoc(doc(alice(), 'orders/o1/messages/m1')))
    await assertSucceeds(deleteDoc(doc(admin(), 'orders/o1/messages/m1')))
  })
  it('the customer can send a message and update the chat summary together, on any order status', async () => {
    await seed('orders/o1', { ...placed(), status: 'delivered' })
    const db = alice()
    const batch = writeBatch(db)
    batch.set(doc(collection(db, 'orders/o1/messages')), msg('customer'))
    batch.update(doc(db, 'orders/o1'), { 'chat.lastAt': serverTimestamp(), 'chat.lastBy': 'customer', 'chat.lastText': 'Can the letters be pink?', 'chat.customerSeenAt': serverTimestamp() })
    await assertSucceeds(batch.commit())
    await assertSucceeds(updateDoc(doc(db, 'orders/o1'), { 'chat.customerSeenAt': serverTimestamp() }))
  })
  it('the customer cannot fake the owner side of the chat summary or change anything else', async () => {
    await seed('orders/o1', placed())
    const db = alice()
    await assertFails(updateDoc(doc(db, 'orders/o1'), { 'chat.lastBy': 'admin', 'chat.lastAt': serverTimestamp(), 'chat.lastText': 'Fake' }))
    await assertFails(updateDoc(doc(db, 'orders/o1'), { 'chat.adminSeenAt': serverTimestamp() }))
    await assertFails(updateDoc(doc(db, 'orders/o1'), { 'chat.customerSeenAt': Timestamp.fromDate(new Date(2030, 0, 1)) }))
    await assertFails(updateDoc(doc(db, 'orders/o1'), { 'chat.lastBy': 'customer', 'chat.lastAt': serverTimestamp(), 'chat.lastText': 'Hi', 'pricing.finalPrice': 1 }))
    await assertFails(updateDoc(doc(bob(), 'orders/o1'), { 'chat.customerSeenAt': serverTimestamp() }))
    await assertSucceeds(updateDoc(doc(admin(), 'orders/o1'), { 'chat.adminSeenAt': serverTimestamp() }))
  })
})

describe('reviews', () => {
  const review = (overrides = {}) => ({
    productId: 'p1', productName: 'Name Garland', orderId: 'o1', userId: 'alice', userName: 'Alice', rating: 5,
    title: 'Lovely', text: 'Beautiful work, thank you!', approved: false, isDemo: false, createdAt: serverTimestamp(), ...overrides,
  })
  it('a customer can review a product from their delivered order, once, unapproved', async () => {
    await seed('orders/o1', { ...newOrder(), status: 'delivered', createdAt: Timestamp.now() })
    await assertFails(setDoc(doc(alice(), 'reviews/o1_p1'), review({ approved: true })))
    await assertFails(setDoc(doc(alice(), 'reviews/other-id'), review()))
    await assertSucceeds(setDoc(doc(alice(), 'reviews/o1_p1'), review()))
    await assertFails(setDoc(doc(alice(), 'reviews/o1_p1'), review({ rating: 1 })))
  })
  it('a customer cannot review before delivery, for a product not in the order, or on another\'s order', async () => {
    await seed('orders/o1', { ...newOrder(), status: 'making', createdAt: Timestamp.now() })
    await assertFails(setDoc(doc(alice(), 'reviews/o1_p1'), review()))
    await seed('orders/o2', { ...newOrder(), status: 'delivered', createdAt: Timestamp.now() })
    await assertFails(setDoc(doc(alice(), 'reviews/o2_p9'), review({ orderId: 'o2', productId: 'p9' })))
    await assertFails(setDoc(doc(bob(), 'reviews/o2_p1'), review({ orderId: 'o2', userId: 'bob' })))
  })
  it('only approved reviews are public; only the admin approves', async () => {
    await seed('reviews/o1_p1', { ...review(), createdAt: Timestamp.now() })
    await assertFails(getDoc(doc(guest(), 'reviews/o1_p1')))
    await assertSucceeds(getDoc(doc(alice(), 'reviews/o1_p1')))
    await assertFails(updateDoc(doc(alice(), 'reviews/o1_p1'), { approved: true }))
    await assertSucceeds(updateDoc(doc(admin(), 'reviews/o1_p1'), { approved: true }))
    await assertSucceeds(getDoc(doc(guest(), 'reviews/o1_p1')))
    await assertSucceeds(getDocs(query(collection(guest(), 'reviews'), where('approved', '==', true))))
  })
})

describe('one shop: no seller accounts', () => {
  const profile = (extra) => ({ name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress, ...extra, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  it('nobody can pick a role at sign-up or add one later', async () => {
    for (const role of ['seller', 'admin', 'owner', 'buyer']) {
      await assertFails(setDoc(doc(alice(), 'users/alice'), profile({ role })))
    }
    await seed('users/alice', { name: 'Alice', email: ALICE.email, phone: '', address: emptyAddress })
    await assertFails(updateDoc(doc(alice(), 'users/alice'), { role: 'seller' }))
  })
  it('a signed-in customer cannot add, edit or delete products, even as their own', async () => {
    await seed('products/live', { name: 'Live', status: 'active' })
    await assertFails(setDoc(doc(alice(), 'products/mine'), { name: 'Mine', status: 'active', ownerId: ALICE.uid }))
    await assertFails(deleteDoc(doc(alice(), 'products/live')))
    await assertSucceeds(setDoc(doc(admin(), 'products/new'), { name: 'New', status: 'active' }))
    await assertSucceeds(deleteDoc(doc(admin(), 'products/new')))
  })
  it('the old seller profiles collection is closed', async () => {
    await assertFails(setDoc(doc(alice(), 'artistProfiles/alice'), { displayName: 'Alice Stitches', status: 'pending' }))
    await assertFails(getDocs(collection(guest(), 'artistProfiles')))
  })
})

describe('wishlists', () => {
  it('only the owner can read and write their wishlist', async () => {
    await assertSucceeds(setDoc(doc(alice(), 'wishlists/alice'), { productIds: ['p1'], updatedAt: serverTimestamp() }))
    await assertFails(getDoc(doc(bob(), 'wishlists/alice')))
    await assertFails(setDoc(doc(bob(), 'wishlists/alice'), { productIds: [], updatedAt: serverTimestamp() }))
  })
})

describe('public forms', () => {
  it('anyone can subscribe once; only the admin can read the list', async () => {
    await assertSucceeds(setDoc(doc(guest(), 'newsletter/a_example_com'), { email: 'a@example.com', createdAt: serverTimestamp() }))
    await assertFails(setDoc(doc(guest(), 'newsletter/a_example_com'), { email: 'a@example.com', createdAt: serverTimestamp() }))
    await assertFails(setDoc(doc(guest(), 'newsletter/bad'), { email: 'not-an-email', createdAt: serverTimestamp() }))
    await assertFails(getDocs(collection(guest(), 'newsletter')))
    await assertSucceeds(getDocs(collection(admin(), 'newsletter')))
  })
  it('anyone can send a valid message; only the admin can read or update it', async () => {
    const msg = { name: 'Sara', email: 'sara@example.com', phone: '', subject: 'Order status', message: 'Hello, when will my order arrive?', status: 'new', createdAt: serverTimestamp() }
    await assertSucceeds(setDoc(doc(guest(), 'messages/m1'), msg))
    await assertFails(setDoc(doc(guest(), 'messages/m2'), { ...msg, status: 'handled' }))
    await assertFails(setDoc(doc(guest(), 'messages/m3'), { ...msg, message: 'hi' }))
    await assertFails(getDoc(doc(guest(), 'messages/m1')))
    await assertSucceeds(updateDoc(doc(admin(), 'messages/m1'), { status: 'handled' }))
  })
  it('unknown collections are closed', async () => {
    await assertFails(setDoc(doc(admin(), 'secrets/x'), { a: 1 }))
  })
})

import { readFileSync } from 'node:fs'
import 'firebase/compat/storage'
import { describe, it, beforeAll, afterAll } from 'vitest'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage'
import 'firebase/compat/firestore'
import { doc, setDoc } from 'firebase/firestore'

let env
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
const img = { contentType: 'image/png' }
const ctx = (uid, claims = {}) => env.authenticatedContext(uid, { email: `${uid}@example.com`, ...claims }).storage()
const guest = () => env.unauthenticatedContext().storage()

beforeAll(async () => {
  const [host, port] = (process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199').split(':')
  const [fsHost, fsPort] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')
  env = await initializeTestEnvironment({
    projectId: 'demo-rang-o-dastakari',
    storage: { rules: readFileSync('storage.rules', 'utf8'), host, port: Number(port) },
    // Storage rules look up admins/{uid} in Firestore.
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: fsHost, port: Number(fsPort) },
  })
})
afterAll(() => env?.cleanup())

describe('storage', () => {
  it('only the admin uploads product photos; anyone can view them', async () => {
    await assertFails(uploadBytes(ref(ctx('alice'), 'products/p1/a.png'), png, img))
    await assertSucceeds(uploadBytes(ref(ctx('owner', { admin: true }), 'products/p1/a.png'), png, img))
    await assertSucceeds(getBytes(ref(guest(), 'products/p1/a.png')))
    await assertFails(deleteObject(ref(ctx('alice'), 'products/p1/a.png')))
  })
  it('an owner listed in Firestore admins/ can manage product photos', async () => {
    await assertFails(uploadBytes(ref(ctx('carol'), 'products/p2/a.png'), png, img))
    await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'admins/carol'), { role: 'owner' }))
    await assertSucceeds(uploadBytes(ref(ctx('carol'), 'products/p2/a.png'), png, img))
    await assertSucceeds(deleteObject(ref(ctx('carol'), 'products/p2/a.png')))
  })
  it('non-image uploads are refused even for the admin', async () => {
    await assertFails(uploadBytes(ref(ctx('owner', { admin: true }), 'products/p1/x.txt'), png, { contentType: 'text/plain' }))
  })
  it('a seller uploads only into their own folder; buyers cannot', async () => {
    await env.withSecurityRulesDisabled(async (c) => {
      await setDoc(doc(c.firestore(), 'users/sam'), { name: 'Sam', email: 'sam@example.com', role: 'seller' })
      await setDoc(doc(c.firestore(), 'users/bea'), { name: 'Bea', email: 'bea@example.com', role: 'buyer' })
    })
    await assertSucceeds(uploadBytes(ref(ctx('sam'), 'sellers/sam/products/p9/a.png'), png, img))
    await assertSucceeds(uploadBytes(ref(ctx('sam'), 'sellers/sam/profile/avatar.png'), png, img))
    await assertFails(uploadBytes(ref(ctx('sam'), 'sellers/sam/profile/notes.txt'), png, { contentType: 'text/plain' }))
    await assertFails(uploadBytes(ref(ctx('bea'), 'sellers/bea/products/p1/a.png'), png, img))
    await assertFails(uploadBytes(ref(ctx('bea'), 'sellers/sam/products/p9/b.png'), png, img))
    await assertSucceeds(getBytes(ref(guest(), 'sellers/sam/products/p9/a.png')))
    await assertFails(deleteObject(ref(ctx('bea'), 'sellers/sam/products/p9/a.png')))
    await assertSucceeds(deleteObject(ref(ctx('sam'), 'sellers/sam/products/p9/a.png')))
  })
  it('reference images are private to their customer and the admin', async () => {
    await assertSucceeds(uploadBytes(ref(ctx('alice'), 'references/alice/o1/reference.png'), png, img))
    await assertFails(uploadBytes(ref(ctx('bob'), 'references/alice/o1/evil.png'), png, img))
    await assertSucceeds(getBytes(ref(ctx('alice'), 'references/alice/o1/reference.png')))
    await assertFails(getBytes(ref(ctx('bob'), 'references/alice/o1/reference.png')))
    await assertFails(getBytes(ref(guest(), 'references/alice/o1/reference.png')))
    await assertSucceeds(getBytes(ref(ctx('owner', { admin: true }), 'references/alice/o1/reference.png')))
  })
})

import { readFileSync } from 'node:fs'
import 'firebase/compat/storage'
import { describe, it, beforeAll, afterAll } from 'vitest'
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import { ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage'

let env
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
const img = { contentType: 'image/png' }
const ctx = (uid, claims = {}) => env.authenticatedContext(uid, { email: `${uid}@example.com`, ...claims }).storage()
const guest = () => env.unauthenticatedContext().storage()

beforeAll(async () => {
  const [host, port] = (process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199').split(':')
  env = await initializeTestEnvironment({
    projectId: 'demo-rang-o-dastakari',
    storage: { rules: readFileSync('storage.rules', 'utf8'), host, port: Number(port) },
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
  it('non-image uploads are refused even for the admin', async () => {
    await assertFails(uploadBytes(ref(ctx('owner', { admin: true }), 'products/p1/x.txt'), png, { contentType: 'text/plain' }))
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

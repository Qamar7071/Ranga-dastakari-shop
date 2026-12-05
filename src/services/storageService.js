import { getStorage, connectStorageEmulator, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { app, usingEmulators, emulatorHost } from '../firebase/config'

// Storage is initialised here (not in config.js) so it only loads on pages that upload.
const storage = getStorage(app)
if (usingEmulators) connectStorageEmulator(storage, emulatorHost(), 9199)
import { compressImage } from '../utils/imageCompress'

const extFor = (type) => ({ 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' })[type] || 'img'

/**
 * Compresses (unless told not to) and uploads an image.
 * @param {Blob|File} file
 * @param {string} basePath path without extension, e.g. products/abc/1712345
 * @returns {Promise<{url: string, path: string}>}
 */
export async function uploadImage(file, basePath, { compress = true, maxSize = 1600 } = {}) {
  const blob = compress ? await compressImage(file, { maxSize }) : file
  if (blob.size > 5 * 1024 * 1024) throw new Error('Image is larger than 5 MB even after compression.')
  const path = `${basePath}.${extFor(blob.type)}`
  const fileRef = ref(storage, path)
  await uploadBytes(fileRef, blob, { contentType: blob.type || 'image/jpeg', cacheControl: 'public, max-age=31536000' })
  const url = await getDownloadURL(fileRef)
  return { url, path }
}

export async function deleteFile(path) {
  if (!path) return
  try {
    await deleteObject(ref(storage, path))
  } catch (err) {
    if (err?.code !== 'storage/object-not-found') console.warn('Could not delete file', path, err)
  }
}

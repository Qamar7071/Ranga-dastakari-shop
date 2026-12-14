/**
 * Resize + re-encode an image in the browser before upload.
 * Returns a Blob (WebP where supported, JPEG otherwise).
 */
export async function compressImage(file, { maxSize = 1600, quality = 0.82 } = {}) {
  if (!file?.type?.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).')
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file

  const bitmap = await loadBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()

  let blob = await toBlob(canvas, 'image/webp', quality)
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', quality)
  return blob
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function loadBitmap(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file)
    } catch {
      /* fall through to <img> decoding */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(blob)
  })
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl)
  return res.blob()
}

/**
 * A small copy of a photo as a data URL (at most about `maxChars`), for keeping it inside an
 * order document when it cannot be uploaded to Storage.
 */
export async function shrinkToDataUrl(dataUrl, maxChars = 300_000) {
  const src = await dataUrlToBlob(dataUrl)
  for (const [maxSize, quality] of [[1000, 0.72], [760, 0.66], [560, 0.6], [420, 0.55]]) {
    const out = await blobToDataUrl(await compressImage(src, { maxSize, quality }))
    if (out.length <= maxChars) return out
  }
  throw new Error('Your reference photo is too large. Please go back and choose a smaller one.')
}

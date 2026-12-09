import { useRef, useState } from 'react'
import { ImagePlus, X, Loader2 } from 'lucide-react'
import { MAX_REFERENCE_MB } from '../../utils/constants'

/** Single-image picker with drag & drop and preview. Parent handles upload. */
export function ImageUploader({ id = 'image-upload', label = 'Upload an image', hint, preview, onSelect, onRemove, busy = false, error, maxMB = MAX_REFERENCE_MB }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)
  const [localError, setLocalError] = useState('')

  const pick = (file) => {
    setLocalError('')
    if (!file) return
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) {
      setLocalError('Please choose a JPG, PNG or WebP image.')
      return
    }
    if (file.size > maxMB * 3 * 1024 * 1024) {
      setLocalError(`That file is very large. Please choose an image under ${maxMB * 3} MB.`)
      return
    }
    onSelect(file)
  }

  const err = error || localError

  if (preview) {
    return (
      <div className="flex items-center gap-4 rounded-[var(--radius-card)] border border-line bg-white p-3">
        <img src={preview} alt="Your reference" className="size-20 rounded-xl object-cover" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold">Reference image added</p>
          <p className="text-muted">We will use it as inspiration for your piece.</p>
        </div>
        <button type="button" onClick={onRemove} className="rounded-full p-2 hover:bg-cream" aria-label="Remove image">
          <X className="size-5" />
        </button>
      </div>
    )
  }

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]) }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-card)] border-2 border-dashed px-6 py-8 text-center transition-colors ${drag ? 'border-terracotta bg-terracotta-tint/50' : 'border-line bg-white hover:border-terracotta'}`}
      >
        {busy ? <Loader2 className="mb-2 size-7 animate-spin text-terracotta" /> : <ImagePlus className="mb-2 size-7 text-terracotta-dark" aria-hidden />}
        <span className="text-sm font-semibold">{label}</span>
        <span className="mt-1 text-xs muted">{hint || `Drag & drop or tap to choose · JPG, PNG, WebP · up to ${maxMB} MB after compression`}</span>
        <input ref={inputRef} id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
      </label>
      {err && <p className="mt-1.5 text-sm text-danger" role="alert">{err}</p>}
    </div>
  )
}

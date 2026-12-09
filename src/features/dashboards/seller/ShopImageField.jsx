import { useId } from 'react'
import { ImagePlus, Loader2, Trash2 } from 'lucide-react'

/** Shop avatar (round) or banner (wide): preview, choose a new photo, or remove it. */
export function ShopImageField({ label, hint, image, shape = 'banner', busy, onSelect, onRemove }) {
  const id = useId()
  const frame = shape === 'avatar' ? 'size-24 rounded-full' : 'aspect-[3/1] w-full rounded-[var(--radius-card)]'
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{label}</p>
      <div className={`flex gap-4 ${shape === 'avatar' ? 'items-center' : 'flex-col'}`}>
        <div className={`relative shrink-0 overflow-hidden border border-line bg-cream ${frame}`}>
          {image?.url ? (
            <img src={image.url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs text-muted">No photo yet</span>
          )}
          {busy && <span className="absolute inset-0 flex items-center justify-center bg-ivory/70"><Loader2 className="size-6 animate-spin text-terracotta" aria-label="Uploading" /></span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={id} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-terracotta/30 hover:border-chocolate/40">
            <ImagePlus className="size-4" aria-hidden /> {image?.url ? 'Change photo' : 'Add photo'}
            <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onSelect(f) }} />
          </label>
          {image?.url && (
            <button type="button" onClick={onRemove} disabled={busy} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-danger hover:bg-status-red">
              <Trash2 className="size-4" aria-hidden /> Remove
            </button>
          )}
          {hint && <p className="w-full text-xs text-muted">{hint}</p>}
        </div>
      </div>
    </div>
  )
}

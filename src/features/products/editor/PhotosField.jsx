import { ArrowLeft, ArrowRight, Trash2, ImagePlus, Loader2 } from 'lucide-react'

const MAX_PHOTOS = 8

/** Product photo grid: upload, reorder (first is the main photo) and remove. */
export function PhotosField({ images, uploading, onUpload, onMove, onRemove, error }) {
  const full = images.length >= MAX_PHOTOS
  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.url} className="group relative aspect-square overflow-hidden rounded-xl bg-cream">
            <img src={img.url} alt={img.alt || `Photo ${i + 1}`} className="h-full w-full object-cover" />
            <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
              {i === 0 && <span className="rounded-full bg-chocolate px-2 py-0.5 text-[0.65rem] font-bold text-ivory">Main</span>}
              {img.preview && <span className="rounded-full bg-white/95 px-2 py-0.5 text-[0.65rem] font-bold text-chocolate">Colour preview</span>}
            </div>
            <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
              <button type="button" onClick={() => onMove(i, -1)} disabled={i === 0} className="rounded-full bg-white/95 p-1.5 disabled:opacity-40" aria-label={`Move photo ${i + 1} earlier`}><ArrowLeft className="size-3.5" /></button>
              <button type="button" onClick={() => onRemove(i)} className="rounded-full bg-white/95 p-1.5 text-danger" aria-label={`Remove photo ${i + 1}`}><Trash2 className="size-3.5" /></button>
              <button type="button" onClick={() => onMove(i, 1)} disabled={i === images.length - 1} className="rounded-full bg-white/95 p-1.5 disabled:opacity-40" aria-label={`Move photo ${i + 1} later`}><ArrowRight className="size-3.5" /></button>
            </div>
          </div>
        ))}
        {!full && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line text-center text-xs font-semibold transition-colors focus-within:border-terracotta-dark hover:border-terracotta">
            {uploading ? <Loader2 className="size-6 animate-spin text-terracotta" aria-hidden /> : <ImagePlus className="size-6 text-terracotta-dark" aria-hidden />}
            <span className="mt-1.5">{uploading ? `Uploading ${uploading}…` : 'Add photos'}</span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { onUpload([...e.target.files].slice(0, MAX_PHOTOS - images.length)); e.target.value = '' }} />
          </label>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">Up to {MAX_PHOTOS} photos. They are resized in your browser (max 1600px) before upload. The first photo is the main one.</p>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}

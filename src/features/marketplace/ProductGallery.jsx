import { ChevronLeft, ChevronRight, Palette } from 'lucide-react'
import { productImage, isColourPreview } from '../../utils/product'

/** Product photos: a large square image with previous/next buttons and a row of thumbnails. */
export function ProductGallery({ product, active = 0, onChange }) {
  const images = product.images?.length ? product.images : [{ url: productImage(product), alt: product.name }]
  const i = Math.min(active, images.length - 1)
  const current = images[i]
  const many = images.length > 1
  const go = (d) => onChange((i + d + images.length) % images.length)
  const arrow = 'absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-chocolate shadow-soft transition hover:bg-white focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100'

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      <div
        className="group image-bed relative aspect-square w-full overflow-hidden lg:flex-1"
        onKeyDown={(e) => { if (!many) return; if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      >
        <img key={current.url} src={current.url} alt={current.alt || product.name} className="h-full w-full animate-fade-up object-cover" />
        {isColourPreview(current) && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-chocolate shadow-soft">
            <Palette className="size-3.5 text-terracotta-dark" aria-hidden /> Colour preview · digitally recoloured
          </span>
        )}
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} className={`${arrow} left-3`} aria-label="Previous photo"><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(1)} className={`${arrow} right-3`} aria-label="Next photo"><ChevronRight className="size-5" /></button>
            <span className="absolute bottom-3 right-3 rounded-full bg-chocolate/75 px-2.5 py-1 text-xs font-medium text-ivory" aria-live="polite">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {many && (
        <div className="scrollbar-none flex gap-2.5 overflow-x-auto lg:max-h-[600px] lg:w-20 lg:flex-col lg:overflow-y-auto" aria-label="Product photos">
          {images.map((img, n) => (
            <button
              type="button"
              key={img.url + n}
              aria-label={`Show photo ${n + 1}${isColourPreview(img) ? ' (colour preview)' : ''}`}
              aria-current={n === i ? 'true' : undefined}
              onClick={() => onChange(n)}
              className={`image-bed relative size-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-ivory transition sm:size-20 ${n === i ? 'ring-chocolate' : 'ring-transparent hover:ring-line'}`}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              {isColourPreview(img) && (
                <span className="absolute bottom-1 right-1 flex size-5 items-center justify-center rounded-full bg-white/95 text-terracotta-dark" aria-hidden>
                  <Palette className="size-3" />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

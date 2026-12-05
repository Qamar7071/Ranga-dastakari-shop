import { productImage } from '../../utils/product'

export function ProductGallery({ product, active = 0, onChange }) {
  const images = product.images?.length ? product.images : [{ url: productImage(product), alt: product.name }]
  const current = images[active] || images[0]
  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {images.length > 1 && (
        <div className="scrollbar-none flex gap-3 overflow-x-auto lg:max-h-[640px] lg:flex-col lg:overflow-y-auto" role="tablist" aria-label="Product images">
          {images.map((img, i) => (
            <button type="button"
              key={img.url + i}
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}`}
              onClick={() => onChange(i)}
              className={`image-bed size-20 shrink-0 rounded-2xl border-2 transition-colors ${i === active ? 'border-ink' : 'border-transparent hover:border-beige-dark'}`}
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="image-bed relative aspect-[4/5] w-full lg:flex-1">
        <img key={current.url} src={current.url} alt={current.alt || product.name} className="h-full w-full animate-fade-up object-cover" />
      </div>
    </div>
  )
}

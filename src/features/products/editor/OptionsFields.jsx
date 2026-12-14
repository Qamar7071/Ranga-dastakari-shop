import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { slugify } from '../../../utils/slug'
import { HEX } from './productForm'

/** Colour rows: swatch, name and which photo shows that colour. */
export function ColorsField({ colors, images, onChange, error }) {
  const update = (i, patch) => onChange(colors.map((c, k) => (k === i ? { ...c, ...patch } : c)))
  return (
    <div>
      <div className="space-y-3">
        {colors.map((c, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-2 sm:grid-cols-[auto_1fr_1fr_auto]">
            <input type="color" value={HEX.test(c.hex) ? c.hex : '#cccccc'} onChange={(e) => update(i, { hex: e.target.value })} className="size-11 cursor-pointer rounded-xl border border-line bg-white p-1" aria-label={`Colour ${i + 1}`} />
            <input value={c.name} placeholder="Colour name" onChange={(e) => update(i, { name: e.target.value })} className="input-base" aria-label={`Colour ${i + 1} name`} />
            <select value={Number.isInteger(c.imageIndex) ? c.imageIndex : ''} onChange={(e) => update(i, { imageIndex: e.target.value === '' ? null : Number(e.target.value) })} className="input-base col-span-2 col-start-2 row-start-2 sm:col-span-1 sm:col-start-auto sm:row-start-auto" aria-label={`Photo for colour ${i + 1}`}>
              <option value="">No photo of this colour</option>
              {images.map((img, k) => <option key={k} value={k}>Shown in photo {k + 1}{img.preview ? ' (colour preview)' : ''}</option>)}
            </select>
            <button type="button" onClick={() => onChange(colors.filter((_, k) => k !== i))} className="rounded-full p-2 text-danger hover:bg-status-red" aria-label={`Remove colour ${i + 1}`}><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>
      <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-3" onClick={() => onChange([...colors, { name: '', hex: '#C2674A', imageIndex: null }])}>Add colour</Button>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}

/** Size rows: label and price multiplier. */
export function SizesField({ sizes, onChange, error }) {
  const update = (i, patch) => onChange(sizes.map((s, k) => (k === i ? { ...s, ...patch } : s)))
  return (
    <div>
      <div className="space-y-3">
        {sizes.map((s, i) => (
          <div key={i} className="grid grid-cols-[1fr_110px_auto] items-center gap-2 sm:grid-cols-[1fr_140px_auto]">
            <input value={s.label} placeholder="e.g. 0–3 months" onChange={(e) => update(i, { label: e.target.value, id: slugify(e.target.value) || `size-${i}` })} className="input-base" aria-label={`Size ${i + 1} label`} />
            <input type="number" step="0.05" min="0.1" value={s.multiplier} onChange={(e) => update(i, { multiplier: e.target.value })} className="input-base" aria-label={`Size ${i + 1} price multiplier`} />
            <button type="button" onClick={() => onChange(sizes.filter((_, k) => k !== i))} disabled={sizes.length === 1} className="rounded-full p-2 text-danger hover:bg-status-red disabled:opacity-30" aria-label={`Remove size ${i + 1}`}><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Multiplier × base price. 1 = base price, 1.25 = 25% more, 0.85 = 15% less.</p>
      <Button type="button" size="sm" variant="ghost" icon={Plus} className="mt-3" onClick={() => onChange([...sizes, { id: `size-${sizes.length}`, label: '', multiplier: 1 }])}>Add size</Button>
      {error && <p className="mt-2 text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}

import { Check } from 'lucide-react'

/** Colour swatches. mode="single" (product page) or "multi" (Studio, up to max). */
export function ColorSwatches({ colors = [], value, onChange, mode = 'single', max = 1, id = 'colors', label = 'Colour' }) {
  const selected = mode === 'single' ? [value].filter(Boolean) : value || []
  const toggle = (name) => {
    if (mode === 'single') return onChange(name)
    if (selected.includes(name)) return onChange(selected.filter((n) => n !== name))
    if (selected.length >= max) return onChange([...selected.slice(1), name])
    return onChange([...selected, name])
  }
  return (
    <fieldset>
      <legend id={`${id}-label`} className="mb-3 text-sm font-semibold">
        {label}
        {selected.length > 0 && <span className="font-normal text-muted">: {selected.join(', ')}</span>}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {colors.map((c) => {
          const on = selected.includes(c.name)
          return (
            <button
              key={c.name}
              type="button"
              role={mode === 'single' ? 'radio' : 'checkbox'}
              aria-checked={on}
              aria-label={c.name}
              title={c.name}
              onClick={() => toggle(c.name)}
              className={`relative size-10 rounded-full border-2 p-0.5 transition-transform hover:scale-105 ${on ? 'border-chocolate' : 'border-transparent hover:border-line'}`}
            >
              <span className="block h-full w-full rounded-full ring-1 ring-black/10" style={{ background: c.hex }} />
              {on && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-chocolate text-ivory">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function SizeSelector({ sizes = [], value, onChange, id = 'size', priceFor }) {
  if (!sizes.length) return null
  return (
    <fieldset>
      <legend id={`${id}-label`} className="mb-3 text-sm font-semibold">Size</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-labelledby={`${id}-label`}>
        {sizes.map((s) => {
          const on = value === s.id
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(s.id)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${on ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/50'}`}
            >
              <span className="block text-sm font-semibold">{s.label}</span>
              {priceFor && <span className={`text-xs ${on ? 'text-ivory/85' : 'text-muted'}`}>{priceFor(s)}</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function ChipGroup({ options, value, onChange, label, id, multiple = false }) {
  const isOn = (v) => (multiple ? (value || []).includes(v) : value === v)
  const click = (v) => {
    if (!multiple) return onChange(value === v ? '' : v)
    const list = value || []
    return onChange(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  }
  return (
    <fieldset>
      {label && <legend id={`${id}-label`} className="mb-3 text-sm font-semibold">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={isOn(o.id)}
            onClick={() => click(o.id)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${isOn(o.id) ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/50'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

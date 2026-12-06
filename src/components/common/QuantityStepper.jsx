import { Minus, Plus } from 'lucide-react'

export function QuantityStepper({ value, onChange, min = 1, max = 50, id, size = 'md', label = 'Quantity' }) {
  const h = size === 'sm' ? 'h-9' : 'h-12'
  const set = (v) => onChange(Math.max(min, Math.min(max, Number.isFinite(v) ? v : min)))
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-[#D6CFBF] bg-white`}>
      <button type="button" onClick={() => set(value - 1)} disabled={value <= min} className="flex h-full w-10 items-center justify-center rounded-l-full hover:bg-beige disabled:opacity-40" aria-label={`Decrease ${label.toLowerCase()}`}>
        <Minus className="size-4" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => set(parseInt(e.target.value, 10))}
        className="h-full w-12 border-0 bg-transparent text-center text-sm font-semibold focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} className="flex h-full w-10 items-center justify-center rounded-r-full hover:bg-beige disabled:opacity-40" aria-label={`Increase ${label.toLowerCase()}`}>
        <Plus className="size-4" />
      </button>
    </div>
  )
}

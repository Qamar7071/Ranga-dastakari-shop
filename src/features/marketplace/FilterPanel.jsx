import { useEffect, useId, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Field'
import { DISPATCH, RATINGS } from './filters'

function Section({ title, children }) {
  return (
    <fieldset className="border-b border-line pb-6 last:border-0">
      <legend className="mb-3 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

function RadioList({ name, options, value, onChange }) {
  return (
    <div className="space-y-2.5">
      {options.map((o) => (
        <label key={o.value || 'any'} className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="size-4 accent-terracotta-dark" />
          <span className={value === o.value ? 'font-medium' : ''}>{o.label}</span>
          {o.count !== undefined && <span className="ml-auto text-xs text-muted">{o.count}</span>}
        </label>
      ))}
    </div>
  )
}

/** Shop filters: category, occasion, price, dispatch time, rating, customizable. Writes to the URL via `update`. */
export function FilterPanel({ filters, categories, categoryCounts, occasions = [], occasionCounts = {}, update, clear, activeCount }) {
  // Only occasions that have pieces (or the one already chosen) are offered.
  const occasionOptions = occasions.filter((o) => occasionCounts[o.id] || o.id === filters.occasion)
  // The panel renders twice (sidebar and phone drawer): keep radio groups and ids separate.
  const uid = useId()
  const [min, setMin] = useState(filters.min ?? '')
  const [max, setMax] = useState(filters.max ?? '')
  useEffect(() => { setMin(filters.min ?? ''); setMax(filters.max ?? '') }, [filters.min, filters.max])
  const applyPrice = (e) => {
    e?.preventDefault()
    const lo = min === '' ? '' : String(Math.max(0, Number(min)))
    const hi = max === '' ? '' : String(Math.max(0, Number(max)))
    update({ min: lo, max: hi })
  }

  return (
    <div className="space-y-6">
      <Section title="Category">
        <RadioList
          name={`${uid}-category`}
          value={filters.category}
          onChange={(v) => update({ category: v })}
          options={[{ value: '', label: 'All categories' }, ...categories.map((c) => ({ value: c.slug, label: c.name, count: categoryCounts[c.id] || 0 }))]}
        />
      </Section>
      {occasionOptions.length > 0 && (
        <Section title="Occasion">
          <RadioList
            name={`${uid}-occasion`}
            value={filters.occasion}
            onChange={(v) => update({ occasion: v })}
            options={[{ value: '', label: 'Any occasion' }, ...occasionOptions.map((o) => ({ value: o.id, label: o.label, count: occasionCounts[o.id] || 0 }))]}
          />
        </Section>
      )}
      <Section title="Price (Rs)">
        <form onSubmit={applyPrice} className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={min} onChange={(e) => setMin(e.target.value)} className="input-base !px-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
          <span className="text-muted" aria-hidden>–</span>
          <input type="number" min="0" inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value)} className="input-base !px-3 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
          <Button type="submit" size="sm" variant="secondary" className="shrink-0">Go</Button>
        </form>
      </Section>
      <Section title="Dispatch time">
        <RadioList name={`${uid}-dispatch`} value={filters.dispatch} onChange={(v) => update({ dispatch: v })} options={DISPATCH} />
      </Section>
      <Section title="Rating">
        <RadioList name={`${uid}-rating`} value={filters.rating} onChange={(v) => update({ rating: v })} options={RATINGS} />
      </Section>
      <Section title="Customization">
        <Checkbox id={`${uid}-custom`} label="Customizable only" description="Pick your own colours, size or name" checked={filters.custom} onChange={(e) => update({ custom: e.target.checked ? '1' : '' })} />
      </Section>
      {activeCount > 0 && <Button variant="ghost" size="sm" icon={X} onClick={clear}>Clear filters</Button>}
    </div>
  )
}

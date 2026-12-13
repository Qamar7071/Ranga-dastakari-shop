import { Check } from 'lucide-react'

export function StudioStepper({ steps, current, onJump, maxReached }) {
  return (
    <ol className="scrollbar-none flex gap-2 overflow-x-auto pb-1" aria-label="Customisation steps">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        const reachable = i <= maxReached
        return (
          <li key={s} className="shrink-0">
            <button
              type="button"
              onClick={() => reachable && onJump(i)}
              disabled={!reachable}
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors ${active ? 'bg-chocolate text-cream' : done ? 'bg-sage-tint text-chocolate hover:bg-sage' : 'bg-white text-muted'} disabled:cursor-default`}
            >
              <span className={`flex size-7 items-center justify-center rounded-full text-xs ${active ? 'bg-terracotta-dark text-white' : done ? 'bg-sage text-chocolate' : 'bg-cream'}`}>
                {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </span>
              {s}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

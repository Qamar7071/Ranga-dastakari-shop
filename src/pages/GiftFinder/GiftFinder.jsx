import { useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Cake, Gem, Heart, Flower2, GraduationCap, Moon, Baby, Gift, Church, Sparkles } from 'lucide-react'
import { ProductGrid } from '../../features/marketplace/ProductGrid'
import { EmptyState } from '../../components/ui/Feedback'
import { Button } from '../../components/ui/Button'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useReveal } from '../../hooks/useMotion'
import { priceRange } from '../../utils/product'

const ICONS = { birthday: Cake, anniversary: Gem, wedding: Church, valentines: Heart, 'mothers-day': Flower2, graduation: GraduationCap, eid: Moon, newborn: Baby, other: Gift }
const BUDGETS = [
  { id: '', label: 'Any budget', min: 0, max: Infinity },
  { id: 'u2', label: 'Under Rs 2,000', min: 0, max: 1999 },
  { id: '2-5', label: 'Rs 2,000 – 5,000', min: 2000, max: 5000 },
  { id: '5p', label: 'Rs 5,000+', min: 5001, max: Infinity },
]

export default function GiftFinder() {
  const { occasion: occasionId } = useParams()
  const navigate = useNavigate()
  const { products, loading } = useCatalog()
  const { occasions, pricing } = useSettings()
  const [budget, setBudget] = useState('')
  const scope = useRef(null)
  const occasion = occasions.find((o) => o.id === occasionId)
  useDocumentTitle(occasion ? `${occasion.label} gifts` : 'Gift Finder')
  useReveal(scope, [occasionId, loading])

  const results = useMemo(() => {
    if (!occasion) return []
    const b = BUDGETS.find((x) => x.id === budget) || BUDGETS[0]
    return products
      .filter((p) => (p.occasions || []).includes(occasion.id))
      .filter((p) => {
        const price = priceRange(p, pricing).min
        return price >= b.min && price <= b.max
      })
      .sort((a, b2) => Number(!!b2.customizable) - Number(!!a.customizable) || (b2.popularity || 0) - (a.popularity || 0))
  }, [products, occasion, budget, pricing])

  return (
    <div ref={scope} className="container-x pt-10 sm:pt-14">
      <header className="max-w-3xl">
        <p className="eyebrow mb-3">Gift Finder</p>
        <h1 className="display text-5xl sm:text-7xl" data-reveal="lines">
          Find the <span className="accent text-terracotta-dark">perfect</span> handmade gift
        </h1>
        <p className="mt-4 text-lg muted">Choose the occasion and we will show the pieces that fit. Everything can be wrapped as a gift.</p>
      </header>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" role="list" aria-label="Occasions">
        {occasions.map((o) => {
          const Icon = ICONS[o.id] || Sparkles
          const on = o.id === occasionId
          return (
            <button type="button"
              key={o.id}
              role="listitem"
              aria-pressed={on}
              onClick={() => navigate(on ? '/gifts' : `/gifts/${o.id}`, { replace: true })}
              className={`group flex flex-col items-start gap-3 rounded-[var(--radius-card)] border p-4 text-left transition-all duration-300 max-sm:last:odd:col-span-2 sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${on ? 'border-chocolate bg-chocolate text-cream' : 'border-line bg-white hover:-translate-y-0.5 hover:shadow-lift'}`}
            >
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-full transition-colors sm:size-12 ${on ? 'bg-terracotta text-white' : 'bg-cream text-terracotta-dark group-hover:bg-terracotta group-hover:text-white'}`}><Icon className="size-5" aria-hidden /></span>
              <span className="display min-w-0 text-lg leading-tight sm:text-h3">{o.label}</span>
            </button>
          )
        })}
      </div>

      <section className="mt-14" aria-live="polite">
        {!occasion ? (
          <EmptyState icon={Gift} title="Pick an occasion to begin" description="We will suggest handmade pieces that suit it, from little tokens to heirlooms." />
        ) : (
          <>
            <div className="mb-8 flex flex-col gap-5 rounded-[var(--radius-card)] bg-cream p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="display text-4xl">{occasion.label}</h2>
                <p className="mt-1 max-w-xl muted">{occasion.blurb}</p>
              </div>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Budget">
                {BUDGETS.map((b) => (
                  <button type="button" key={b.id} role="radio" aria-checked={budget === b.id} onClick={() => setBudget(b.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${budget === b.id ? 'bg-chocolate text-cream' : 'bg-white hover:bg-cream'}`}>
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
            {!loading && results.length === 0 ? (
              <EmptyState title="Nothing in this range yet" description="Try another budget, or design something made just for this occasion." action={<Button to={`/customize?occasion=${occasion.id}`} icon={Sparkles}>Design a gift</Button>} />
            ) : (
              <ProductGrid products={results} loading={loading} skeletons={4} />
            )}
            <div className="mt-14 flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-dashed border-line p-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold">Can't find it? We will make it from scratch for your {occasion.label.toLowerCase()}.</p>
              <Button to={`/customize?occasion=${occasion.id}`} icon={Sparkles}>Design it yourself</Button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}

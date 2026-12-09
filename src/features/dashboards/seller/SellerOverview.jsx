import { Link } from 'react-router-dom'
import { Store, PencilLine, MapPin, Check, Mail, Package, Eye, FileText, ExternalLink, Plus } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { StatCard } from '../../../components/ui/StatCard'
import { Button } from '../../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui/Feedback'
import { useAuth } from '../../../context/AuthContext'
import { useCatalog } from '../../../context/CatalogContext'
import { useArtistProfile } from '../../../hooks/useArtistProfile'
import { useSellerProducts } from '../../../hooks/useSellerProducts'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { formatDate } from '../../../utils/format'
import { SELLER_STATUS } from './sellerStatus'

const STATUS_TEXT = {
  pending: 'Thanks for applying. Our team reviews every seller before their shop goes live. This page updates by itself when your status changes.',
  approved: 'Your shop is approved. Keep your shop profile up to date so buyers know what you make.',
  suspended: 'Your shop is suspended and hidden from buyers. If you think this is a mistake, please contact us.',
}

function Steps({ status }) {
  const steps = [
    { label: 'Applied', done: true },
    { label: 'Reviewed by our team', done: status !== 'pending' },
    { label: status === 'suspended' ? 'Suspended' : 'Approved', done: status === 'approved' },
  ]
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-3">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-3 rounded-xl border border-line bg-ivory px-3.5 py-3 text-sm">
          <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.done ? 'bg-chocolate text-ivory' : 'border border-line bg-white text-muted'}`} aria-hidden>
            {s.done ? <Check className="size-4" /> : i + 1}
          </span>
          <span className={s.done ? 'font-medium' : 'text-muted'}>{s.label}<span className="sr-only">{s.done ? ' (done)' : ' (not yet)'}</span></span>
        </li>
      ))}
    </ol>
  )
}

export default function SellerOverview() {
  useDocumentTitle('Seller dashboard')
  const { user, displayName } = useAuth()
  const { categories } = useCatalog()
  const { profile, loading, error } = useArtistProfile(user?.uid)
  const { products } = useSellerProducts(user?.uid)

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 rounded-[var(--radius-card)]" />
        <Skeleton className="h-40 rounded-[var(--radius-card)]" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} />
  if (!profile) {
    return (
      <EmptyState
        icon={Store}
        title="Finish your seller application"
        description="Tell us your shop name and what you make. Our team reviews every application."
        action={<Button to="/seller/profile" variant="accent" icon={PencilLine}>Complete shop profile</Button>}
      />
    )
  }

  const status = SELLER_STATUS[profile.status] || SELLER_STATUS.pending
  const categoryNames = (profile.categories || []).map((slug) => categories.find((c) => c.slug === slug)?.name).filter(Boolean)

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Seller dashboard</p>
        <h1 className="display mt-2 text-[2rem] sm:text-h1">Hello, {displayName.split(' ')[0] || 'there'}</h1>
      </div>

      {profile.status === 'approved' && (
        <section aria-label="Your products" className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Live products" value={products.filter((p) => p.status === 'active').length} icon={Eye} to="/seller/products" />
          <StatCard label="Drafts" value={products.filter((p) => p.status !== 'active').length} icon={FileText} to="/seller/products" />
          <StatCard label="All products" value={products.length} icon={Package} to="/seller/products" />
        </section>
      )}

      <section aria-labelledby="status-title" className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="status-title" className="display text-h3">Shop status</h2>
          <Badge tone={status.tone} icon={status.icon}>{status.label}</Badge>
        </div>
        <p className="mt-3 max-w-2xl text-muted">{STATUS_TEXT[profile.status] || STATUS_TEXT.pending}</p>
        <Steps status={profile.status} />
        <p className="mt-4 text-xs text-muted">
          Applied {formatDate(profile.createdAt)}
          {profile.reviewedAt && profile.status !== 'pending' ? ` · Reviewed ${formatDate(profile.reviewedAt)}` : ''}
        </p>
        {profile.status === 'suspended' && (
          <Button to="/contact" variant="secondary" size="sm" icon={Mail} className="mt-4">Contact us</Button>
        )}
        {profile.status === 'approved' && (
          <div className="mt-5 flex flex-wrap gap-2">
            <Button to="/seller/products/new" variant="accent" size="sm" icon={Plus}>Add product</Button>
            <Button to={`/artists/${user.uid}`} variant="secondary" size="sm" icon={ExternalLink}>View my shop</Button>
          </div>
        )}
      </section>

      <section aria-labelledby="shop-title" className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {profile.avatar?.url && <img src={profile.avatar.url} alt="" className="size-14 shrink-0 rounded-full object-cover" />}
            <div className="min-w-0">
            <h2 id="shop-title" className="display text-h3">{profile.displayName}</h2>
            {profile.city && <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" aria-hidden />{profile.city}</p>}
            </div>
          </div>
          <Button to="/seller/profile" variant="secondary" size="sm" icon={PencilLine}>Edit shop profile</Button>
        </div>
        {profile.bio ? (
          <p className="mt-4 max-w-2xl whitespace-pre-line">{profile.bio}</p>
        ) : (
          <p className="mt-4 text-sm text-muted">
            No description yet. <Link to="/seller/profile" className="font-semibold text-terracotta-dark hover:underline">Add one</Link> so buyers know your style.
          </p>
        )}
        {categoryNames.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {categoryNames.map((n) => <Badge key={n}>{n}</Badge>)}
          </div>
        )}
      </section>
    </div>
  )
}

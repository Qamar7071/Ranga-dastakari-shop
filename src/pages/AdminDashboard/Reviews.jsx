import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, EyeOff, Trash2 } from 'lucide-react'
import { AdminHeader } from '../../components/admin/AdminUI'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Tabs } from '../../components/common/Tabs'
import { Stars } from '../../components/common/Rating'
import { ConfirmDialog } from '../../components/common/Modal'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListReviews, approveReview, hideReview, deleteReview } from '../../services/reviewService'
import { formatDate } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'

export default function Reviews() {
  useDocumentTitle('Reviews')
  const { data, loading, error, reload } = useAsync(adminListReviews, [])
  const catalog = useCatalog()
  const { toast } = useToast()
  const [tab, setTab] = useState('pending')
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const reviews = data || []
  const shown = useMemo(() => reviews.filter((r) => (tab === 'pending' ? !r.approved : r.approved)), [reviews, tab])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const act = async (review, fn, title) => {
    setBusyId(review.id)
    try {
      await fn(review)
      toast({ title })
      setToDelete(null)
      reload()
      catalog.reload()
    } catch (err) {
      toast({ title: 'Action failed', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <AdminHeader title="Reviews" description="Only customers with a delivered order can review. Reviews go live after you approve them." />
      <Tabs
        className="mb-6"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'pending', label: 'Waiting for approval', count: reviews.filter((r) => !r.approved).length },
          { id: 'approved', label: 'Live', count: reviews.filter((r) => r.approved).length },
        ]}
      />
      {shown.length === 0 ? (
        <EmptyState title={tab === 'pending' ? 'Nothing to approve' : 'No live reviews yet'} description={tab === 'pending' ? 'New reviews will show up here.' : 'Approved reviews appear on product pages.'} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map((r) => (
            <article key={r.id} className="card-surface flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Stars value={r.rating} />
                  <h2 className="mt-2 font-semibold">{r.title || 'No title'}</h2>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  {r.isDemo && <Badge tone="muted">Sample</Badge>}
                  <Badge tone={r.approved ? 'sage' : 'terracotta'}>{r.approved ? 'Live' : 'Pending'}</Badge>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed">{r.text}</p>
              <p className="mt-3 text-xs muted">
                {r.userName} · {formatDate(r.createdAt)} · <Link to={`/product/${catalog.getById(r.productId)?.slug || ''}`} className="underline">{r.productName}</Link>
                {r.orderId && <> · <Link to={`/admin/orders/${r.orderId}`} className="underline">order</Link></>}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-beige pt-4">
                {r.approved ? (
                  <Button size="sm" variant="outline" icon={EyeOff} loading={busyId === r.id} onClick={() => act(r, hideReview, 'Review hidden')}>Hide</Button>
                ) : (
                  <Button size="sm" variant="sage" icon={Check} loading={busyId === r.id} onClick={() => act(r, approveReview, 'Review approved')}>Approve</Button>
                )}
                <Button size="sm" variant="ghost" icon={Trash2} className="text-danger" onClick={() => setToDelete(r)}>Delete</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => act(toDelete, deleteReview, 'Review deleted')} loading={busyId === toDelete?.id} title="Delete review?" message="The review is removed for good and the product rating is updated." confirmLabel="Delete" />
    </div>
  )
}

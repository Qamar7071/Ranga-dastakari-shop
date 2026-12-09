import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Eye, EyeOff, Package } from 'lucide-react'
import { PageHeader } from '../../../components/ui/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import { DataTable, SearchInput } from '../../../components/ui/DataTable'
import { ConfirmDialog } from '../../../components/ui/Modal'
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui/Feedback'
import { useAuth } from '../../../context/AuthContext'
import { useSettings } from '../../../context/SettingsContext'
import { useToast } from '../../../context/ToastContext'
import { useArtistProfile } from '../../../hooks/useArtistProfile'
import { useSellerProducts } from '../../../hooks/useSellerProducts'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { deleteProduct, setProductStatus } from '../../../services/productService'
import { productImage, priceRange } from '../../../utils/product'
import { formatPrice } from '../../../utils/format'
import { AVAILABILITY } from '../../../utils/constants'
import { friendlyFirebaseError } from '../../../utils/validation'
import { NotApprovedNotice } from './NotApprovedNotice'

const STATUS = { active: { label: 'Live', tone: 'green' }, draft: { label: 'Draft', tone: 'muted' }, archived: { label: 'Archived', tone: 'muted' } }

/** A seller's products: publish or hide, edit and delete. Changes show in the marketplace straight away. */
export default function SellerProducts() {
  useDocumentTitle('My products')
  const { user } = useAuth()
  const { pricing } = useSettings()
  const { toast } = useToast()
  const { profile, loading: profileLoading } = useArtistProfile(user?.uid)
  const { products, loading, error } = useSellerProducts(user?.uid)
  const [q, setQ] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const approved = profile?.status === 'approved'
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return products
      .filter((p) => !term || `${p.name} ${p.categoryName}`.toLowerCase().includes(term))
      .sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0))
  }, [products, q])

  const toggle = async (p) => {
    const next = p.status === 'active' ? 'draft' : 'active'
    if (next === 'active' && !p.images?.length) {
      toast({ title: 'Add a photo first', description: 'A product needs at least one photo before it can go live.', tone: 'error' })
      return
    }
    setBusyId(p.id)
    try {
      await setProductStatus(p.id, next, profile.displayName)
      toast({ title: next === 'active' ? 'Product is live' : 'Product hidden', description: p.name })
    } catch (err) {
      toast({ title: 'Could not update the product', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const remove = async () => {
    setBusyId(toDelete.id)
    try {
      await deleteProduct(toDelete)
      toast({ title: 'Product deleted', description: toDelete.name })
      setToDelete(null)
    } catch (err) {
      toast({ title: 'Could not delete', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  const actions = (p) => (
    <div className="flex justify-end gap-1">
      {approved && (
        <button type="button" onClick={() => toggle(p)} disabled={busyId === p.id} className="rounded-full p-2 hover:bg-cream disabled:opacity-40" aria-label={p.status === 'active' ? `Hide ${p.name}` : `Publish ${p.name}`} title={p.status === 'active' ? 'Hide from the marketplace' : 'Publish'}>
          {p.status === 'active' ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      )}
      {approved && <Link to={`/seller/products/${p.id}`} className="rounded-full p-2 hover:bg-cream" aria-label={`Edit ${p.name}`} title="Edit"><Pencil className="size-4" /></Link>}
      <button type="button" onClick={() => setToDelete(p)} className="rounded-full p-2 text-danger hover:bg-status-red" aria-label={`Delete ${p.name}`} title="Delete"><Trash2 className="size-4" /></button>
    </div>
  )

  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (p) => (
        <div className="flex items-center gap-3">
          <img src={productImage(p)} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0">
            <p className="font-semibold">{p.name}</p>
            <p className="text-xs text-muted">{p.categoryName}</p>
          </div>
        </div>
      ),
    },
    { key: 'price', header: 'Price', render: (p) => <span className="font-semibold">{formatPrice(priceRange(p, pricing).min)}</span> },
    { key: 'availability', header: 'Availability', render: (p) => `${AVAILABILITY[p.availability]?.label || ''}${p.availability === 'in_stock' && p.stock != null ? ` (${p.stock})` : ''}` },
    { key: 'status', header: 'Status', render: (p) => <Badge tone={(STATUS[p.status] || STATUS.draft).tone}>{(STATUS[p.status] || STATUS.draft).label}</Badge> },
    { key: 'actions', header: '', className: 'text-right', render: actions },
  ]

  return (
    <div>
      <PageHeader
        title="My products"
        description="Live products show in the marketplace straight away. Drafts stay hidden until you publish them."
        actions={approved && <Button to="/seller/products/new" variant="accent" icon={Plus}>Add product</Button>}
      />
      {!profileLoading && !approved && <NotApprovedNotice status={profile?.status} className="mb-6" />}

      {error ? (
        <ErrorState message={error} />
      ) : loading ? (
        <Skeleton className="h-64 rounded-[var(--radius-card)]" />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No products yet"
          description={approved ? 'Add your first piece with photos, colours, sizes and a price.' : 'Your products will appear here once your shop is approved.'}
          action={approved && <Button to="/seller/products/new" variant="accent" icon={Plus}>Add your first product</Button>}
        />
      ) : (
        <>
          <SearchInput value={q} onChange={setQ} placeholder="Search your products" className="mb-5 max-w-sm" />
          {rows.length === 0 ? (
            <EmptyState title="No products match your search" />
          ) : (
            <>
              <ul className="space-y-3 md:hidden">
                {rows.map((p) => (
                  <li key={p.id} className="card-surface flex items-center gap-3 p-3">
                    <img src={productImage(p)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className="text-sm"><span className="font-semibold">{formatPrice(priceRange(p, pricing).min)}</span> <span className="text-muted">· {AVAILABILITY[p.availability]?.label}</span></p>
                      <Badge tone={(STATUS[p.status] || STATUS.draft).tone} className="mt-1">{(STATUS[p.status] || STATUS.draft).label}</Badge>
                    </div>
                    {actions(p)}
                  </li>
                ))}
              </ul>
              <div className="hidden md:block">
                <DataTable columns={columns} rows={rows} caption="My products" minWidth={680} />
              </div>
            </>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        loading={busyId === toDelete?.id}
        title="Delete this product?"
        message={`“${toDelete?.name}” and its photos will be deleted for good. Past orders keep their own copy of the details.`}
        confirmLabel="Delete"
      />
    </div>
  )
}

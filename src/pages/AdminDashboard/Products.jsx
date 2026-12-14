import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Eraser, PackagePlus } from 'lucide-react'
import { AdminHeader, Table, SearchInput } from '../../components/admin/AdminUI'
import { Button } from '../../components/ui/Button'
import { Badge, SampleBadge } from '../../components/ui/Badge'
import { ConfirmDialog } from '../../components/ui/Modal'
import { PageLoader, ErrorState, EmptyState } from '../../components/ui/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useCatalog } from '../../context/CatalogContext'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListProducts, deleteProduct, deleteDemoData, addSampleCatalog } from '../../services/productService'
import { productImage, priceRange, isLowStock } from '../../utils/product'
import { formatPrice } from '../../utils/format'
import { AVAILABILITY } from '../../utils/constants'
import { friendlyFirebaseError } from '../../utils/validation'

export default function Products() {
  useDocumentTitle('Products')
  const { data, loading, error, reload } = useAsync(adminListProducts, [])
  const catalog = useCatalog()
  const { pricing } = useSettings()
  const { toast } = useToast()
  const [q, setQ] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [demoConfirm, setDemoConfirm] = useState(false)
  const [sampleConfirm, setSampleConfirm] = useState(false)
  const [busy, setBusy] = useState(false)

  const products = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (data || []).filter((p) => !term || `${p.name} ${p.categoryName} ${p.slug}`.toLowerCase().includes(term)).sort((a, b) => a.name.localeCompare(b.name))
  }, [data, q])
  const demoCount = (data || []).filter((p) => p.isDemo).length

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const remove = async () => {
    setBusy(true)
    try {
      await deleteProduct(toDelete)
      toast({ title: 'Product deleted', description: toDelete.name })
      setToDelete(null)
      reload()
      catalog.reload()
    } catch (err) {
      toast({ title: 'Could not delete', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const removeDemo = async () => {
    setBusy(true)
    try {
      const n = await deleteDemoData()
      toast({ title: 'Demo data removed', description: `${n} sample records deleted.` })
      setDemoConfirm(false)
      reload()
      catalog.reload()
    } catch (err) {
      toast({ title: 'Could not remove demo data', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const addSamples = async () => {
    setBusy(true)
    try {
      const n = await addSampleCatalog()
      toast({ title: 'Sample products added', description: `${n} sample products are now in the shop, each marked Sample.` })
      setSampleConfirm(false)
      reload()
      catalog.reload()
    } catch (err) {
      toast({ title: 'Could not add sample products', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }
  const sampleButton = (size) => <Button variant="secondary" size={size} icon={PackagePlus} onClick={() => setSampleConfirm(true)}>Add sample products</Button>

  return (
    <div>
      <AdminHeader
        title="Products"
        description="Every product in your shop. Products marked Sample are demo data, not real inventory."
        actions={
          <>
            {demoCount > 0
              ? <Button variant="secondary" size="sm" icon={Eraser} onClick={() => setDemoConfirm(true)}>Remove demo data ({demoCount})</Button>
              : sampleButton('sm')}
            <Button to="/admin/products/new" icon={Plus} size="sm">New product</Button>
          </>
        }
      />
      <SearchInput value={q} onChange={setQ} placeholder="Search products" className="mb-5 max-w-sm" />
      {/* Phones: a card per product with price, stock and the edit/delete buttons in view. */}
      <ul className="space-y-3 md:hidden" aria-label="Products">
        {products.length === 0 ? (
          <li><EmptyState title="No products" description="Create your first product, or add sample products to show how the shop looks." action={<div className="flex flex-wrap justify-center gap-2"><Button to="/admin/products/new" icon={Plus}>New product</Button>{sampleButton('md')}</div>} /></li>
        ) : (
          products.map((p) => (
            <li key={p.id} className="card-surface flex items-center gap-3 p-3">
              <Link to={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <img src={productImage(p)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="block text-sm">
                    <span className="font-semibold">{formatPrice(priceRange(p, pricing).min)}</span>
                    <span className="text-muted"> · {AVAILABILITY[p.availability]?.label}{p.availability === 'in_stock' && p.stock != null ? ` (${p.stock})` : ''}</span>
                  </span>
                  <span className="flex flex-wrap gap-1.5 pt-1">
                    <Badge tone={p.status === 'active' ? 'sage' : 'muted'}>{p.status === 'active' ? 'Active' : 'Draft'}</Badge>
                    {p.isDemo && <SampleBadge className="!bg-cream" />}
                    {isLowStock(p) && <Badge tone="accent">Low stock</Badge>}
                  </span>
                </span>
              </Link>
              <div className="flex shrink-0 flex-col gap-1">
                <Link to={`/admin/products/${p.id}`} className="rounded-full p-2.5 hover:bg-cream" aria-label={`Edit ${p.name}`}><Pencil className="size-4" /></Link>
                <button type="button" onClick={() => setToDelete(p)} className="rounded-full p-2.5 text-danger hover:bg-[#F6DCD6]" aria-label={`Delete ${p.name}`}><Trash2 className="size-4" /></button>
              </div>
            </li>
          ))
        )}
      </ul>
      <div className="max-md:hidden">
      <Table head={['Product', 'Category', 'Price', 'Availability', 'Status', '']} empty={products.length === 0 && <EmptyState className="m-4 border-0" title="No products" description="Create your first product, or add sample products to show how the shop looks." action={<div className="flex flex-wrap justify-center gap-2"><Button to="/admin/products/new" icon={Plus}>New product</Button>{sampleButton('md')}</div>} />}>
        {products.map((p) => (
          <tr key={p.id} className="hover:bg-cream/60">
            <td className="px-4 py-3">
              <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                <img src={productImage(p)} alt="" className="size-12 rounded-xl object-cover" />
                <span className="min-w-0">
                  <span className="block font-semibold hover:underline">{p.name}</span>
                  <span className="flex gap-1.5 pt-0.5">{p.isDemo && <SampleBadge className="!bg-cream" />}{p.featured && <Badge tone="accent">Featured</Badge>}{p.customizable && <Badge>Custom</Badge>}</span>
                </span>
              </Link>
            </td>
            <td className="px-4 py-3 text-muted">{p.categoryName}</td>
            <td className="px-4 py-3"><span className="font-semibold">{formatPrice(priceRange(p, pricing).min)}</span><span className="block text-xs muted">base {formatPrice(p.basePrice)}</span></td>
            <td className={`px-4 py-3 ${isLowStock(p) ? 'font-semibold text-terracotta-dark' : ''}`}>{AVAILABILITY[p.availability]?.label}{p.availability === 'in_stock' && p.stock != null ? ` (${p.stock})` : ''}</td>
            <td className="px-4 py-3"><Badge tone={p.status === 'active' ? 'green' : 'muted'}>{p.status === 'active' ? 'Live' : 'Draft'}</Badge></td>
            <td className="px-4 py-3">
              <div className="flex justify-end gap-1">
                <Link to={`/admin/products/${p.id}`} className="rounded-full p-2 hover:bg-cream" aria-label={`Edit ${p.name}`}><Pencil className="size-4" /></Link>
                <button type="button" onClick={() => setToDelete(p)} className="rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label={`Delete ${p.name}`}><Trash2 className="size-4" /></button>
              </div>
            </td>
          </tr>
        ))}
      </Table>
      </div>
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={busy} title="Delete product?" message={`“${toDelete?.name}” and its uploaded images will be permanently deleted. Past orders keep their own copy of the details.`} confirmLabel="Delete" />
      <ConfirmDialog
        open={sampleConfirm}
        onClose={() => setSampleConfirm(false)}
        onConfirm={addSamples}
        loading={busy}
        title="Add sample products?"
        message="Adds 19 sample products in 6 categories, each with 5 colours, so you can show how the shop works. Every one is marked Sample, and their photos are small placeholders, not your work. Remove them with “Remove demo data” before real customers order."
        confirmLabel="Add sample products"
      />
      <ConfirmDialog open={demoConfirm} onClose={() => setDemoConfirm(false)} onConfirm={removeDemo} loading={busy} title="Remove all demo data?" message="This deletes every sample product, sample review and sample coupon, and takes the sample photos off the sample categories. Your own products, categories and orders are not touched." confirmLabel="Remove demo data" />
    </div>
  )
}

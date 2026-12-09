import { Heart } from 'lucide-react'
import { ProductGrid } from '../../features/marketplace/ProductGrid'
import { EmptyState, Notice } from '../../components/ui/Feedback'
import { Button } from '../../components/ui/Button'
import { PageHeader } from '../../components/ui/PageHeader'
import { useWishlist } from '../../context/WishlistContext'
import { useCatalog } from '../../context/CatalogContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { plural } from '../../utils/format'

/** Saved pieces. Items that were hidden or removed by their maker are counted, not shown. */
export default function Wishlist() {
  useDocumentTitle('Wishlist')
  const { ids, removeMany } = useWishlist()
  const { getById, loading } = useCatalog()
  const { toast } = useToast()
  const products = ids.map(getById).filter(Boolean)
  const gone = loading ? [] : ids.filter((id) => !getById(id))

  const removeGone = async () => {
    try {
      await removeMany(gone)
      toast({ title: 'Removed unavailable pieces', tone: 'info', duration: 2500 })
    } catch {
      toast({ title: 'Could not update wishlist', tone: 'error' })
    }
  }

  return (
    <div>
      <PageHeader
        title="Wishlist"
        description={loading ? 'Pieces you have saved for later.' : products.length ? `${plural(products.length, 'saved piece')}. Prices and availability are live.` : 'Pieces you have saved for later.'}
        actions={products.length > 0 && <Button to="/shop" variant="secondary" size="sm">Keep browsing</Button>}
      />
      {gone.length > 0 && (
        <Notice className="mb-6">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {plural(gone.length, 'saved piece is', 'saved pieces are')} no longer available.
            <button type="button" onClick={removeGone} className="font-semibold text-terracotta-dark hover:underline">Remove {gone.length === 1 ? 'it' : 'them'}</button>
          </span>
        </Notice>
      )}
      {!loading && products.length === 0 ? (
        <EmptyState icon={Heart} title={gone.length ? 'Nothing available right now' : 'Your wishlist is empty'} description="Tap the heart on any piece to save it here." action={<Button to="/shop">Discover pieces</Button>} />
      ) : (
        <ProductGrid products={products} loading={loading} skeletons={3} columns={3} />
      )}
    </div>
  )
}

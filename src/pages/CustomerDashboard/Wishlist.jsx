import { Heart } from 'lucide-react'
import { ProductGrid } from '../../components/products/ProductGrid'
import { EmptyState } from '../../components/common/Feedback'
import { Button } from '../../components/common/Button'
import { useWishlist } from '../../context/WishlistContext'
import { useCatalog } from '../../context/CatalogContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function Wishlist() {
  useDocumentTitle('Wishlist')
  const { ids } = useWishlist()
  const { getById, loading } = useCatalog()
  const products = ids.map(getById).filter(Boolean)
  return (
    <div>
      <h1 className="display text-4xl sm:text-5xl">Wishlist</h1>
      <p className="mt-2 muted">Pieces you have saved for later.</p>
      <div className="mt-8">
        {!loading && products.length === 0 ? (
          <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any product to save it here." action={<Button to="/shop">Discover pieces</Button>} />
        ) : (
          <ProductGrid products={products} loading={loading} skeletons={3} className="xl:grid-cols-3" />
        )}
      </div>
    </div>
  )
}

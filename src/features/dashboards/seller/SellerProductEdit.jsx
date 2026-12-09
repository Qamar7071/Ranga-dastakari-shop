import { useParams } from 'react-router-dom'
import { PageLoader, ErrorState } from '../../../components/ui/Feedback'
import { useAuth } from '../../../context/AuthContext'
import { useArtistProfile } from '../../../hooks/useArtistProfile'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { ProductEditor } from '../../products/editor/ProductEditor'
import { NotApprovedNotice } from './NotApprovedNotice'

/** Create or edit one of the seller's own products. Only approved shops (the rules check it too). */
export default function SellerProductEdit() {
  const { productId } = useParams()
  useDocumentTitle(productId ? 'Edit product' : 'Add product')
  const { user } = useAuth()
  const { profile, loading, error } = useArtistProfile(user?.uid)
  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} />
  if (profile?.status !== 'approved') return <NotApprovedNotice status={profile?.status} />
  return (
    <ProductEditor
      key={productId || 'new'}
      mode="seller"
      productId={productId}
      seller={{ uid: user.uid, shopName: profile.displayName }}
      backTo="/seller/products"
    />
  )
}

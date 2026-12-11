import { useParams } from 'react-router-dom'
import { ProductEditor } from '../../features/products/editor/ProductEditor'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** The owner's product editor. */
export default function ProductForm() {
  const { productId } = useParams()
  useDocumentTitle(productId ? 'Edit product' : 'New product')
  return <ProductEditor key={productId || 'new'} productId={productId} backTo="/admin/products" />
}

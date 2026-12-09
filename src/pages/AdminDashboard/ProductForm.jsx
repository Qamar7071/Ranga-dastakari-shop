import { useParams } from 'react-router-dom'
import { ProductEditor } from '../../features/products/editor/ProductEditor'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** The owner's product editor (store products and any seller's product). */
export default function ProductForm() {
  const { productId } = useParams()
  useDocumentTitle(productId ? 'Edit product' : 'New product')
  return <ProductEditor key={productId || 'new'} mode="admin" productId={productId} backTo="/admin/products" />
}

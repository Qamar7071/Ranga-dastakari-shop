import { Button } from '../../components/common/Button'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="display text-[9rem] leading-none text-beige-dark sm:text-[14rem]">404</p>
      <h1 className="display -mt-4 text-4xl sm:text-5xl">This thread came <span className="accent text-terracotta-dark">loose</span></h1>
      <p className="mt-4 max-w-md muted">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex gap-3">
        <Button to="/">Go home</Button>
        <Button to="/shop" variant="outline">Visit the shop</Button>
      </div>
    </div>
  )
}

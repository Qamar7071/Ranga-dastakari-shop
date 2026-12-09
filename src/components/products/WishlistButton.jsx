import { Heart } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../context/ToastContext'

export function WishlistButton({ productId, productName = 'Item', className = '', withLabel = false }) {
  const { has, toggle } = useWishlist()
  const { toast } = useToast()
  const active = has(productId)
  const onClick = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      const added = await toggle(productId)
      toast({ title: added ? 'Saved to wishlist' : 'Removed from wishlist', description: productName, tone: 'info', duration: 2500 })
    } catch {
      toast({ title: 'Could not update wishlist', tone: 'error' })
    }
  }
  if (withLabel) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-6 font-semibold transition-colors hover:border-chocolate/40 ${className}`}>
        <Heart className={`size-5 ${active ? 'fill-terracotta text-terracotta' : ''}`} aria-hidden />
        {active ? 'Saved' : 'Wishlist'}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      className={`flex size-10 items-center justify-center rounded-full bg-white/95 shadow-soft backdrop-blur transition-transform hover:scale-105 ${className}`}
    >
      <Heart className={`size-[18px] transition-colors ${active ? 'fill-terracotta text-terracotta' : 'text-chocolate'}`} aria-hidden />
    </button>
  )
}

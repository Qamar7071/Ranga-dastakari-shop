import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TicketPercent, X } from 'lucide-react'
import { getCoupon, normalizeCode } from '../../services/couponService'
import { applyCoupon } from '../../utils/pricing'
import { useAuth } from '../../context/AuthContext'

/** Loads and validates a coupon code against an amount. */
export function useCoupon(code, amount) {
  const { user } = useAuth()
  const [coupon, setCoupon] = useState(null)
  const [state, setState] = useState({ loading: false, error: null })

  useEffect(() => {
    let alive = true
    if (!code || !user) {
      setCoupon(null)
      setState({ loading: false, error: null })
      return undefined
    }
    setState({ loading: true, error: null })
    getCoupon(code)
      .then((c) => alive && (setCoupon(c), setState({ loading: false, error: c ? null : 'Coupon not found.' })))
      .catch(() => alive && setState({ loading: false, error: 'Could not check this coupon.' }))
    return () => { alive = false }
  }, [code, user])

  const result = coupon ? applyCoupon(coupon, amount) : { discount: 0, error: state.error }
  return { coupon, loading: state.loading, discount: result.discount, error: code ? result.error || state.error : null, needsLogin: !!code && !user }
}

export function CouponField({ code, setCode, state }) {
  const [value, setValue] = useState('')
  if (code) {
    return (
      <div>
        <div className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm ${state.error || state.needsLogin ? 'bg-[#F6DCD6]' : 'bg-sage-tint'}`}>
          <span className="flex items-center gap-2 font-semibold"><TicketPercent className="size-4" />{code}</span>
          <button type="button" onClick={() => setCode('')} className="rounded-full p-1 hover:bg-white/60" aria-label="Remove coupon"><X className="size-4" /></button>
        </div>
        {state.needsLogin ? (
          <p className="mt-1.5 text-xs">
            <Link to="/login?next=/bag" className="font-semibold underline">Log in</Link> to apply this coupon.
          </p>
        ) : state.error ? (
          <p className="mt-1.5 text-xs text-danger" role="alert">{state.error}</p>
        ) : state.loading ? (
          <p className="mt-1.5 text-xs muted">Checking…</p>
        ) : null}
      </div>
    )
  }
  // Not a <form>: this field also sits inside the checkout form, and forms cannot nest.
  const apply = () => {
    const c = normalizeCode(value)
    if (c) setCode(c)
    setValue('')
  }
  return (
    <div className="flex gap-2">
      <label htmlFor="coupon" className="sr-only">Coupon code</label>
      <input
        id="coupon"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply() } }}
        placeholder="Coupon code"
        className="input-base !py-2.5 uppercase"
      />
      <button type="button" onClick={apply} className="shrink-0 rounded-xl border border-chocolate px-4 text-sm font-semibold hover:bg-chocolate hover:text-cream">Apply</button>
    </div>
  )
}

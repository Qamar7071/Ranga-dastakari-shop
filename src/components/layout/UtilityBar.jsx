import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSettings } from '../../context/SettingsContext'
import { useAuth } from '../../context/AuthContext'

export function UtilityBar() {
  const { store } = useSettings()
  const { user, isAdmin } = useAuth()
  const messages = (store.announcement || []).filter(Boolean)
  const [i, setI] = useState(0)

  useEffect(() => {
    if (messages.length < 2) return undefined
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 4500)
    return () => clearInterval(t)
  }, [messages.length])

  return (
    <div className="bg-ink text-cream">
      <div className="container-x flex h-9 items-center justify-between gap-4 text-xs">
        <p key={i} className="animate-fade-up truncate font-medium tracking-wide" aria-live="polite">
          {messages[i % Math.max(1, messages.length)] || 'Handmade in Pakistan'}
        </p>
        <nav aria-label="Utility" className="hidden items-center gap-5 sm:flex">
          <Link to="/account/orders" className="link-underline">Track order</Link>
          <Link to="/contact" className="link-underline">Help</Link>
          {isAdmin && <Link to="/admin" className="link-underline">Admin</Link>}
          {!user && <Link to="/login" className="link-underline">Sign in</Link>}
        </nav>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useSettings } from '../../context/SettingsContext'

/** One-line store announcements, set by the admin in Settings. Hidden when there are none. */
export function AnnouncementBar() {
  const { store } = useSettings()
  const messages = (store.announcement || []).filter(Boolean)
  const [i, setI] = useState(0)

  useEffect(() => {
    if (messages.length < 2) return undefined
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 5000)
    return () => clearInterval(t)
  }, [messages.length])

  if (!messages.length) return null
  return (
    <div className="bg-chocolate text-ivory">
      <p key={i} className="container-x animate-fade-up truncate py-2 text-center text-[0.8rem] font-medium" aria-live="polite">
        {messages[i % messages.length]}
      </p>
    </div>
  )
}

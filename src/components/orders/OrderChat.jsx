import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send } from 'lucide-react'
import { Button } from '../common/Button'
import { subscribeOrderMessages, sendOrderMessage, markChatSeen, hasUnreadChat } from '../../services/orderChatService'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { formatDateTime } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'

/**
 * Live conversation between the customer and the owner about one order.
 * viewer: 'customer' on the customer's order page, 'admin' in the dashboard.
 */
export function OrderChat({ order, viewer }) {
  const { store } = useSettings()
  const { toast } = useToast()
  const [messages, setMessages] = useState(null)
  const [error, setError] = useState(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef(null)
  const seenFor = useRef(0)

  useEffect(
    () => subscribeOrderMessages(order.id, (list) => { setMessages(list); setError(null) }, (err) => setError(friendlyFirebaseError(err))),
    [order.id],
  )

  // Keep the newest message in view (scrolls the chat box only, never the page).
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages?.length])

  // Opening the chat marks the other side's messages as read.
  const lastAt = order.chat?.lastAt?.toMillis?.() || 0
  useEffect(() => {
    if (!messages || !hasUnreadChat(order, viewer) || seenFor.current === lastAt) return
    seenFor.current = lastAt
    markChatSeen(order, viewer).catch(() => { seenFor.current = 0 })
  }, [messages, lastAt, order, viewer])

  const send = async () => {
    const clean = text.trim()
    if (!clean || sending) return
    setSending(true)
    setText('') // the message shows in the list straight away; put the text back if sending fails
    try {
      await sendOrderMessage(order, {
        text: clean,
        sender: viewer,
        senderName: viewer === 'admin' ? store.name || 'Rang-o-Dastakari' : order.customer?.name || 'Customer',
      })
    } catch (err) {
      setText(clean)
      toast({ title: 'Message not sent', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSending(false)
    }
  }

  const otherName = viewer === 'admin' ? order.customer?.name || 'the customer' : store.name || 'the studio'

  return (
    <section className="card-surface p-5 sm:p-6" aria-labelledby={`chat-${order.id}`}>
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-beige text-ink"><MessageCircle className="size-5" aria-hidden /></span>
        <div className="min-w-0">
          <h2 id={`chat-${order.id}`} className="font-semibold">Messages</h2>
          <p className="text-sm muted">
            {viewer === 'admin'
              ? `Chat with ${otherName} about this order. They see your replies on their order page.`
              : 'Ask about colours, size or delivery. The studio replies here.'}
          </p>
        </div>
      </div>

      <ol
        ref={listRef}
        data-lenis-prevent
        aria-live="polite"
        aria-label={`Messages with ${otherName}`}
        className="mt-5 max-h-[26rem] min-h-[7rem] space-y-3 overflow-y-auto overscroll-contain rounded-2xl bg-cream/70 p-3 sm:p-4"
      >
        {error ? (
          <li className="py-6 text-center text-sm text-danger" role="alert">{error}</li>
        ) : messages === null ? (
          <li className="py-6 text-center text-sm muted">Loading messages…</li>
        ) : messages.length === 0 ? (
          <li className="py-6 text-center text-sm muted">No messages yet. Write the first one below.</li>
        ) : (
          messages.map((m) => {
            const mine = m.sender === viewer
            return (
              <li key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${mine ? 'rounded-br-md bg-ink text-cream' : 'rounded-bl-md bg-white text-ink shadow-sm'}`}>
                  {m.text}
                </div>
                <p className="mt-1 px-1 text-[0.72rem] muted">
                  {mine ? 'You' : m.senderName} · {m.pending ? 'Sending…' : formatDateTime(m.createdAt)}
                </p>
              </li>
            )
          })
        )}
      </ol>

      <form
        className="mt-4 flex items-end gap-2"
        onSubmit={(e) => { e.preventDefault(); send() }}
      >
        <label htmlFor={`chat-input-${order.id}`} className="sr-only">Write a message</label>
        <textarea
          id={`chat-input-${order.id}`}
          rows={2}
          maxLength={1000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }}
          placeholder={viewer === 'admin' ? 'Write a reply…' : 'Write a message…'}
          className="input-base min-h-[3rem] flex-1 resize-none"
        />
        <Button type="submit" icon={Send} loading={sending} disabled={!text.trim()} className="shrink-0" aria-label="Send message">
          <span className="max-sm:hidden">Send</span>
        </Button>
      </form>
      <p className="mt-2 text-xs muted max-sm:hidden">Enter to send · Shift+Enter for a new line</p>
    </section>
  )
}

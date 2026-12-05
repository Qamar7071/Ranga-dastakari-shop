import { useState } from 'react'
import { Mail, Check, Trash2, Download, RotateCcw } from 'lucide-react'
import { AdminHeader, Table, exportCsv } from '../../components/admin/AdminUI'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Tabs } from '../../components/common/Tabs'
import { ConfirmDialog } from '../../components/common/Modal'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListMessages, setMessageStatus, deleteMessage, adminListSubscribers } from '../../services/messageService'
import { formatDateTime, formatDate } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'

const subjectLabel = (s) => s || 'General'

export default function Inbox() {
  useDocumentTitle('Inbox')
  const messages = useAsync(adminListMessages, [])
  const subscribers = useAsync(adminListSubscribers, [])
  const { toast } = useToast()
  const [tab, setTab] = useState('messages')
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  if (messages.loading || subscribers.loading) return <PageLoader />
  if (messages.error) return <ErrorState message={messages.error} onRetry={messages.reload} />

  const list = messages.data || []
  const subs = subscribers.data || []

  const run = async (id, fn, title) => {
    setBusyId(id)
    try {
      await fn()
      toast({ title })
      setToDelete(null)
      messages.reload()
    } catch (err) {
      toast({ title: 'Action failed', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <AdminHeader title="Inbox" description="Messages from the contact form and newsletter sign-ups." />
      <Tabs className="mb-6" value={tab} onChange={setTab} tabs={[{ id: 'messages', label: 'Messages', count: list.filter((m) => m.status === 'new').length }, { id: 'newsletter', label: 'Newsletter', count: subs.length }]} />
      {tab === 'messages' ? (
        list.length === 0 ? (
          <EmptyState title="No messages yet" description="When someone uses the contact form, it lands here." />
        ) : (
          <div className="space-y-4">
            {list.map((m) => (
              <article key={m.id} className={`card-surface p-5 ${m.status === 'new' ? 'ring-2 ring-terracotta/40' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{m.name} <span className="font-normal muted">· {m.email}{m.phone ? ` · ${m.phone}` : ''}</span></p>
                    <p className="text-xs muted">{formatDateTime(m.createdAt)} · {subjectLabel(m.subject)}</p>
                  </div>
                  <Badge tone={m.status === 'new' ? 'terracotta' : 'muted'}>{m.status === 'new' ? 'New' : 'Handled'}</Badge>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.message}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-beige pt-4">
                  <Button size="sm" variant="outline" icon={Mail} href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${subjectLabel(m.subject)}`)}`}>Reply by email</Button>
                  {m.phone && <WhatsAppButton size="sm" phone={m.phone} text={`Assalam o Alaikum ${m.name}, thank you for contacting Rang-o-Dastakari.`}>Reply on WhatsApp</WhatsAppButton>}
                  {m.status === 'new' ? (
                    <Button size="sm" variant="sage" icon={Check} loading={busyId === m.id} onClick={() => run(m.id, () => setMessageStatus(m.id, 'handled'), 'Marked as handled')}>Mark handled</Button>
                  ) : (
                    <Button size="sm" variant="ghost" icon={RotateCcw} loading={busyId === m.id} onClick={() => run(m.id, () => setMessageStatus(m.id, 'new'), 'Marked as new')}>Mark as new</Button>
                  )}
                  <Button size="sm" variant="ghost" icon={Trash2} className="text-danger" onClick={() => setToDelete(m)}>Delete</Button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <Button size="sm" variant="outline" icon={Download} disabled={!subs.length} onClick={() => exportCsv('newsletter.csv', [['Email', 'Joined'], ...subs.map((s) => [s.email, formatDate(s.createdAt)])])}>Export CSV</Button>
          </div>
          <Table head={['Email', 'Joined']} empty={!subs.length && <EmptyState className="m-4 border-0" title="No subscribers yet" />}>
            {subs.map((s) => (
              <tr key={s.id}><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3 muted">{formatDate(s.createdAt)}</td></tr>
            ))}
          </Table>
        </>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={() => run(toDelete.id, () => deleteMessage(toDelete.id), 'Message deleted')} loading={busyId === toDelete?.id} title="Delete message?" message="This message will be removed for good." confirmLabel="Delete" />
    </div>
  )
}

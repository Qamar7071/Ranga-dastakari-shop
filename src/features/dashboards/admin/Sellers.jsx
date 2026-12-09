import { useEffect, useMemo, useState } from 'react'
import { Store, CheckCircle2, Ban, RotateCcw, MapPin, Mail, Phone } from 'lucide-react'
import { AdminHeader } from '../../../components/admin/AdminUI'
import { DataTable, SearchInput } from '../../../components/ui/DataTable'
import { Tabs } from '../../../components/ui/Tabs'
import { Badge } from '../../../components/ui/Badge'
import { Button } from '../../../components/ui/Button'
import { Modal, ConfirmDialog } from '../../../components/ui/Modal'
import { EmptyState, ErrorState, Skeleton } from '../../../components/ui/Feedback'
import { useCatalog } from '../../../context/CatalogContext'
import { useToast } from '../../../context/ToastContext'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { subscribeAllArtists, setArtistStatus } from '../../../services/artistService'
import { adminListUsers } from '../../../services/userService'
import { formatDate, toDate } from '../../../utils/format'
import { SELLER_STATUS } from '../seller/sellerStatus'

const TABS = ['pending', 'approved', 'suspended', 'all']

/** Seller applications: the owner approves, suspends or reinstates artist profiles. */
export default function Sellers() {
  useDocumentTitle('Sellers')
  const { toast } = useToast()
  const { categories } = useCatalog()
  const [artists, setArtists] = useState(null)
  const [error, setError] = useState(null)
  const [users, setUsers] = useState({})
  const [tab, setTab] = useState('pending')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => subscribeAllArtists((list) => { setArtists(list); setError(null) }, (e) => setError(e.message || 'Could not load sellers.')), [])
  useEffect(() => {
    adminListUsers()
      .then((list) => setUsers(Object.fromEntries(list.map((u) => [u.id, u]))))
      .catch(() => setUsers({}))
  }, [])

  const counts = useMemo(() => {
    const c = { pending: 0, approved: 0, suspended: 0, all: artists?.length || 0 }
    artists?.forEach((a) => { c[a.status] = (c[a.status] || 0) + 1 })
    return c
  }, [artists])

  const rows = useMemo(() => {
    if (!artists) return []
    const term = q.trim().toLowerCase()
    return artists
      .filter((a) => tab === 'all' || a.status === tab)
      .filter((a) => !term || [a.displayName, a.city, users[a.id]?.name, users[a.id]?.email].some((v) => v?.toLowerCase().includes(term)))
      .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0))
  }, [artists, tab, q, users])

  const change = async (artist, status) => {
    setBusy(true)
    try {
      await setArtistStatus(artist.id, status)
      toast({ title: `${artist.displayName} is now ${SELLER_STATUS[status].label.toLowerCase()}` })
      setConfirm(null)
      setOpen(null)
    } catch (e) {
      toast({ title: 'Could not update the seller', description: e.message, tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'shop',
      header: 'Shop',
      render: (a) => (
        <div className="min-w-0">
          <p className="font-semibold">{a.displayName}</p>
          {a.city && <p className="text-xs text-muted">{a.city}</p>}
        </div>
      ),
    },
    {
      key: 'seller',
      header: 'Seller',
      render: (a) => (
        <div className="min-w-0">
          <p>{users[a.id]?.name || '—'}</p>
          <p className="truncate text-xs text-muted">{users[a.id]?.email || ''}</p>
        </div>
      ),
    },
    { key: 'applied', header: 'Applied', render: (a) => formatDate(a.createdAt) },
    { key: 'status', header: 'Status', render: (a) => { const s = SELLER_STATUS[a.status] || SELLER_STATUS.pending; return <Badge tone={s.tone} icon={s.icon}>{s.label}</Badge> } },
    { key: 'actions', header: '', className: 'text-right', render: (a) => <Button size="sm" variant="secondary" onClick={() => setOpen(a)}>Review</Button> },
  ]

  const current = open && artists?.find((a) => a.id === open.id)
  const owner = current && users[current.id]
  const categoryNames = (current?.categories || []).map((slug) => categories.find((c) => c.slug === slug)?.name).filter(Boolean)

  return (
    <div>
      <AdminHeader title="Sellers" description="Every seller starts as pending. Approve a shop once you have checked it. Suspended shops are hidden from buyers." />

      <Tabs
        tabs={TABS.map((id) => ({ id, label: id === 'all' ? 'All' : SELLER_STATUS[id].label, count: counts[id] || 0 }))}
        value={tab}
        onChange={setTab}
        className="mb-5"
      />
      <SearchInput value={q} onChange={setQ} placeholder="Search by shop, city, name or email" className="mb-5 max-w-md" />

      {error ? (
        <ErrorState message={error} />
      ) : !artists ? (
        <Skeleton className="h-64 rounded-[var(--radius-card)]" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Store}
          title={q ? 'No sellers match your search' : tab === 'pending' ? 'No applications waiting' : 'No sellers here yet'}
          description={tab === 'pending' && !q ? 'New seller applications appear here as soon as someone applies.' : undefined}
        />
      ) : (
        <>
          {/* Phones: one card per seller. Larger screens: the table. */}
          <ul className="space-y-3 md:hidden">
            {rows.map((a) => {
              const s = SELLER_STATUS[a.status] || SELLER_STATUS.pending
              return (
                <li key={a.id} className="card-surface p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{a.displayName}</p>
                      <p className="truncate text-xs text-muted">{[a.city, users[a.id]?.email].filter(Boolean).join(' · ')}</p>
                    </div>
                    <Badge tone={s.tone} icon={s.icon}>{s.label}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-muted">Applied {formatDate(a.createdAt)}</span>
                    <Button size="sm" variant="secondary" onClick={() => setOpen(a)}>Review</Button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="hidden md:block">
            <DataTable columns={columns} rows={rows} caption="Sellers" minWidth={720} />
          </div>
        </>
      )}

      <Modal
        open={Boolean(current)}
        onClose={() => setOpen(null)}
        title={current?.displayName || 'Seller'}
        footer={current && (
          <div className="flex flex-wrap justify-end gap-2">
            {current.status !== 'suspended' && (
              <Button variant="secondary" icon={Ban} onClick={() => setConfirm({ artist: current, status: 'suspended' })}>Suspend</Button>
            )}
            {current.status === 'pending' && <Button variant="accent" icon={CheckCircle2} loading={busy} onClick={() => change(current, 'approved')}>Approve</Button>}
            {current.status === 'suspended' && <Button variant="accent" icon={RotateCcw} loading={busy} onClick={() => change(current, 'approved')}>Reinstate</Button>}
          </div>
        )}
      >
        {current && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={(SELLER_STATUS[current.status] || SELLER_STATUS.pending).tone}>{(SELLER_STATUS[current.status] || SELLER_STATUS.pending).label}</Badge>
              <span className="text-muted">Applied {formatDate(current.createdAt)}</span>
            </div>
            <dl className="grid gap-2">
              {current.city && <div className="flex items-center gap-2"><MapPin className="size-4 text-muted" aria-hidden /><dt className="sr-only">City</dt><dd>{current.city}</dd></div>}
              {owner?.email && <div className="flex items-center gap-2"><Mail className="size-4 text-muted" aria-hidden /><dt className="sr-only">Email</dt><dd>{owner.name} · {owner.email}</dd></div>}
              {owner?.phone && <div className="flex items-center gap-2"><Phone className="size-4 text-muted" aria-hidden /><dt className="sr-only">Phone</dt><dd>{owner.phone}</dd></div>}
            </dl>
            <div>
              <p className="mb-1 font-semibold">About the shop</p>
              <p className="whitespace-pre-line text-muted">{current.bio || 'The seller has not written a description yet.'}</p>
            </div>
            {categoryNames.length > 0 && (
              <div className="flex flex-wrap gap-1.5">{categoryNames.map((n) => <Badge key={n}>{n}</Badge>)}</div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => change(confirm.artist, confirm.status)}
        title={`Suspend ${confirm?.artist.displayName || 'this seller'}?`}
        message="Their shop will be hidden from buyers. You can reinstate it at any time."
        confirmLabel="Suspend"
        loading={busy}
      />
    </div>
  )
}

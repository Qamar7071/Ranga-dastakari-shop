import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download } from 'lucide-react'
import { AdminHeader, Table, SearchInput, exportCsv } from '../../components/admin/AdminUI'
import { Button } from '../../components/common/Button'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useAllOrders } from '../../hooks/useOrders'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListUsers } from '../../services/userService'
import { orderValue, countsAsSale } from '../../utils/analytics'
import { formatPrice, formatDate, initials, toDate } from '../../utils/format'

export default function Customers() {
  useDocumentTitle('Customers')
  const users = useAsync(adminListUsers, [])
  const { orders, loading: ordersLoading } = useAllOrders()
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const stats = {}
    orders.forEach((o) => {
      const s = (stats[o.userId] ||= { count: 0, spent: 0, last: null })
      s.count += 1
      if (countsAsSale(o)) s.spent += orderValue(o)
      const d = toDate(o.createdAt)
      if (d && (!s.last || d > s.last)) s.last = d
    })
    const term = q.trim().toLowerCase()
    return (users.data || [])
      .map((u) => ({ ...u, ...(stats[u.id] || { count: 0, spent: 0, last: null }) }))
      .filter((u) => !term || `${u.name} ${u.email} ${u.phone} ${u.address?.city}`.toLowerCase().includes(term))
      .sort((a, b) => (b.last?.getTime() ?? 0) - (a.last?.getTime() ?? 0) || (a.name || '').localeCompare(b.name || ''))
  }, [users.data, orders, q])

  if (users.loading || ordersLoading) return <PageLoader />
  if (users.error) return <ErrorState message={users.error} onRetry={users.reload} />

  const download = () =>
    exportCsv('customers.csv', [
      ['Name', 'Email', 'Phone', 'City', 'Orders', 'Spent (PKR)', 'Joined'],
      ...rows.map((u) => [u.name, u.email, u.phone, u.address?.city, u.count, u.spent, formatDate(u.createdAt)]),
    ])

  return (
    <div>
      <AdminHeader title="Customers" description="Everyone with an account. Spent counts confirmed and delivered orders." actions={<Button size="sm" variant="outline" icon={Download} onClick={download} disabled={!rows.length}>Export CSV</Button>} />
      <SearchInput value={q} onChange={setQ} placeholder="Search name, email, phone or city" className="mb-5 max-w-sm" />
      <Table head={['Customer', 'Phone', 'City', 'Orders', 'Spent', 'Last order']} empty={!rows.length && <EmptyState className="m-4 border-0" title="No customers found" />}>
        {rows.map((u) => (
          <tr key={u.id} className="hover:bg-cream/60">
            <td className="px-4 py-3">
              <Link to={`/admin/customers/${u.id}`} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-beige text-sm font-bold">{initials(u.name || u.email)}</span>
                <span className="min-w-0">
                  <span className="block font-semibold hover:underline">{u.name || 'No name'}</span>
                  <span className="block truncate text-xs muted">{u.email}</span>
                </span>
              </Link>
            </td>
            <td className="px-4 py-3">{u.phone || '—'}</td>
            <td className="px-4 py-3">{u.address?.city || '—'}</td>
            <td className="px-4 py-3">{u.count}</td>
            <td className="px-4 py-3 font-semibold">{formatPrice(u.spent)}</td>
            <td className="px-4 py-3 muted">{u.last ? formatDate(u.last) : '—'}</td>
          </tr>
        ))}
      </Table>
    </div>
  )
}

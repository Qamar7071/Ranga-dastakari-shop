import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AdminHeader, Table, SearchInput, exportCsv } from '../../components/admin/AdminUI'
import { StatusBadge } from '../../components/orders/StatusBadge'
import { Tabs } from '../../components/ui/Tabs'
import { Button } from '../../components/ui/Button'
import { PageLoader, ErrorState, EmptyState } from '../../components/ui/Feedback'
import { useAllOrders } from '../../hooks/useOrders'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatDate, formatPrice } from '../../utils/format'
import { orderValue } from '../../utils/analytics'
import { statusLabel } from '../../utils/orderStatus'
import { hasUnreadChat } from '../../utils/chat'
import { UnreadChatBadge } from '../../components/orders/OrderParts'
import { PaymentStatusBadge } from '../../components/orders/PaymentPanel'
import { planLabel, paymentStatusLabel, METHOD_LABELS } from '../../utils/payment'

const shortPlan = (p = {}) => (p.plan === 'advance' ? `${p.advancePercent}% advance · ${METHOD_LABELS[p.advanceMethod || p.method]}` : p.method === 'whatsapp' ? 'WhatsApp' : 'COD')

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'received', label: 'New', test: (o) => o.status === 'received' },
  { id: 'messages', label: 'Unread messages', test: (o) => hasUnreadChat(o, 'admin') },
  { id: 'payments', label: 'Payments to check', test: (o) => o.payment?.status === 'advance_submitted' },
  { id: 'active', label: 'In progress', test: (o) => ['confirmed', 'designing', 'making', 'quality_check'].includes(o.status) },
  { id: 'dispatched', label: 'Dispatched', test: (o) => o.status === 'dispatched' },
  { id: 'delivered', label: 'Delivered', test: (o) => o.status === 'delivered' },
  { id: 'closed', label: 'Rejected / cancelled', test: (o) => ['rejected', 'cancelled'].includes(o.status) },
]

export default function Orders() {
  useDocumentTitle('Orders')
  const { orders, loading, error } = useAllOrders()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const filter = FILTERS.find((f) => f.id === params.get('status')) || FILTERS[0]

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return orders.filter(filter.test).filter((o) => !term || [o.orderCode, o.customer?.name, o.customer?.phone, o.customer?.email].join(' ').toLowerCase().includes(term))
  }, [orders, filter, q])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} />

  const download = () =>
    exportCsv('orders.csv', [
      ['Order', 'Date', 'Customer', 'Phone', 'City', 'Type', 'Items', 'Estimated', 'Final', 'Status', 'Payment'],
      ...list.map((o) => [o.orderCode, formatDate(o.createdAt), o.customer.name, o.customer.phone, o.delivery?.city, o.type, o.items.map((i) => `${i.name} x${i.qty}`).join('; '), o.pricing.estimatedTotal, o.pricing.finalPrice ?? '', statusLabel(o.status), `${planLabel(o.payment)} / ${paymentStatusLabel(o.payment.status)}`]),
    ])

  return (
    <div>
      <AdminHeader title="Orders" description="Open an order to accept it, set the final price and move it through each stage." actions={<Button variant="secondary" size="sm" onClick={download}>Export CSV</Button>} />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={filter.id} onChange={(id) => setParams(id === 'all' ? {} : { status: id }, { replace: true })} tabs={FILTERS.map((f) => ({ id: f.id, label: f.label, count: orders.filter(f.test).length }))} />
        <SearchInput value={q} onChange={setQ} placeholder="Search code, name, phone" className="lg:max-w-xs" />
      </div>
      {/* Phones: one card per order, so code, status and total are all visible without side-scrolling. */}
      <ul className="space-y-3 md:hidden" aria-label="Orders">
        {list.length === 0 ? (
          <li><EmptyState title="No orders here" description="Try another filter." /></li>
        ) : (
          list.map((o) => (
            <li key={o.id}>
              <Link to={`/admin/orders/${o.id}`} className="card-surface block p-4 active:bg-cream/60">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{o.orderCode}</p>
                    <p className="text-xs muted">{formatDate(o.createdAt)} · {o.type === 'custom' ? 'Custom' : 'Ready-made'}</p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{o.customer.name}</p>
                    <p className="text-xs muted">{o.delivery?.city}{o.delivery?.city ? ' · ' : ''}{shortPlan(o.payment)} · {paymentStatusLabel(o.payment.status)}</p>
                  </div>
                  <p className="shrink-0 text-right font-semibold">
                    {formatPrice(orderValue(o))}
                    {o.pricing.finalPrice == null && <span className="block text-xs font-normal muted">estimate</span>}
                  </p>
                </div>
                {hasUnreadChat(o, 'admin') && <UnreadChatBadge className="mt-3 flex w-fit" />}
              </Link>
            </li>
          ))
        )}
      </ul>
      <div className="max-md:hidden">
      <Table head={['Order', 'Date', 'Customer', 'Type', 'Total', 'Payment', 'Status']} empty={list.length === 0 && <EmptyState className="m-4 border-0" title="No orders here" description="Try another filter." />}>
        {list.map((o) => (
          <tr key={o.id} className="hover:bg-cream/60">
            <td className="px-4 py-3 font-semibold">
              <Link to={`/admin/orders/${o.id}`} className="hover:underline">{o.orderCode}</Link>
              {hasUnreadChat(o, 'admin') && <UnreadChatBadge className="mt-1 flex w-fit" />}
            </td>
            <td className="px-4 py-3 muted">{formatDate(o.createdAt)}</td>
            <td className="px-4 py-3"><span className="block font-medium">{o.customer.name}</span><span className="text-xs muted">{o.delivery?.city}</span></td>
            <td className="px-4 py-3">{o.type === 'custom' ? 'Custom' : 'Ready-made'}</td>
            <td className="px-4 py-3 font-semibold">{formatPrice(orderValue(o))}{o.pricing.finalPrice == null && <span className="block text-xs font-normal muted">estimate</span>}</td>
            <td className="px-4 py-3 text-xs">{shortPlan(o.payment)}<span className="mt-1 block"><PaymentStatusBadge status={o.payment.status} /></span></td>
            <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
          </tr>
        ))}
      </Table>
      </div>
    </div>
  )
}

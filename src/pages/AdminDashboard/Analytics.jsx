import { useMemo, useState } from 'react'
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { AdminHeader, Panel, StatCard } from '../../components/admin/AdminUI'
import { Tabs } from '../../components/common/Tabs'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { useAllOrders } from '../../hooks/useOrders'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { monthlySeries, popularProducts, orderValue, countsAsSale } from '../../utils/analytics'
import { ALL_STATUSES } from '../../utils/orderStatus'
import { formatPrice, toDate } from '../../utils/format'
import { themeColor } from '../../utils/theme'

// Chart tokens: one hue per chart (single series), recessive axes and grid.
// Chart colours come from src/styles/index.css, so they change with the site palette.
const C = {
  bar: themeColor('terracotta', '#B9755B'),
  line: themeColor('ink', '#0067C0'),
  grid: themeColor('beige', '#EDE2D5'),
  axis: themeColor('ink-soft', '#526878'),
  cursor: themeColor('cream', '#FAF6F0'),
}
const compact = (n) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n))
const axisProps = { tick: { fill: C.axis, fontSize: 12 }, tickLine: false, axisLine: false }

function ChartTooltip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl bg-ink px-3 py-2 text-sm text-cream shadow-lg">
      <p className="text-xs opacity-75">{label}</p>
      <p className="font-semibold">{format(payload[0].value)}</p>
    </div>
  )
}

function DataTable({ caption, head, rows }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="cursor-pointer font-semibold text-terracotta-dark">Show as table</summary>
      <div className="mt-3 overflow-x-auto" data-lenis-prevent>
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-xs uppercase tracking-wider text-ink-soft"><tr>{head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-beige">{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="py-2 pr-4">{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  )
}

/** Ranked horizontal bars in one hue. Text stays in text colours; the bar carries magnitude only. */
function RankBars({ items, format, label }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="space-y-3" aria-label={label}>
      {items.map((i) => (
        <li key={i.key} title={`${i.label}: ${format(i.value)}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{i.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">{format(i.value)}</span>
          </div>
          <div className="h-2.5 rounded-full bg-cream">
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.max(2, (i.value / max) * 100)}%`, background: C.bar }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Analytics() {
  useDocumentTitle('Analytics')
  const { orders, loading, error } = useAllOrders()
  const [range, setRange] = useState('6')

  const data = useMemo(() => {
    const months = Number(range)
    const series = monthlySeries(orders, months)
    const now = new Date()
    const from = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
    const inRange = orders.filter((o) => (toDate(o.createdAt) || 0) >= from)
    const sales = inRange.filter(countsAsSale)
    const revenue = sales.reduce((n, o) => n + orderValue(o), 0)
    const closedBad = inRange.filter((o) => ['rejected', 'cancelled'].includes(o.status)).length
    const statusCounts = ALL_STATUSES.map((s) => ({ key: s.id, label: s.label, value: inRange.filter((o) => o.status === s.id).length })).filter((s) => s.value > 0)
    const popular = popularProducts(inRange, 6)
    const custom = inRange.filter((o) => o.type === 'custom').length
    return { series, inRange, revenue, salesCount: sales.length, aov: sales.length ? Math.round(revenue / sales.length) : 0, closedBad, statusCounts, popular, custom }
  }, [orders, range])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} />

  const { series, inRange, revenue, salesCount, aov, closedBad, statusCounts, popular, custom } = data

  return (
    <div>
      <AdminHeader
        title="Analytics"
        description="Revenue counts orders you have confirmed (at the final price), from confirmed through delivered. Rejected and cancelled orders are excluded."
        actions={<Tabs value={range} onChange={setRange} tabs={[{ id: '6', label: 'Last 6 months' }, { id: '12', label: 'Last 12 months' }]} />}
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue" value={formatPrice(revenue)} tone="ink" hint={`${salesCount} confirmed orders`} />
        <StatCard label="Orders placed" value={inRange.length} hint={`${custom} custom · ${inRange.length - custom} ready-made`} />
        <StatCard label="Average order" value={formatPrice(aov)} hint="Confirmed orders only" />
        <StatCard label="Rejected or cancelled" value={inRange.length ? `${Math.round((closedBad / inRange.length) * 100)}%` : '0%'} hint={`${closedBad} of ${inRange.length} orders`} />
      </div>

      {inRange.length === 0 ? (
        <EmptyState className="mt-6" title="No orders in this period" description="Charts will fill in as orders arrive." />
      ) : (
        <>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Revenue by month">
              <div className="h-72" role="img" aria-label={`Bar chart of monthly revenue over the last ${range} months`}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="28%">
                    <CartesianGrid vertical={false} stroke={C.grid} />
                    <XAxis dataKey="label" {...axisProps} />
                    <YAxis {...axisProps} width={48} tickFormatter={compact} />
                    <Tooltip cursor={{ fill: C.cursor }} content={<ChartTooltip format={formatPrice} />} />
                    <Bar dataKey="revenue" name="Revenue" fill={C.bar} radius={[4, 4, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <DataTable caption="Revenue by month" head={['Month', 'Revenue']} rows={series.map((s) => [s.label, formatPrice(s.revenue)])} />
            </Panel>

            <Panel title="Orders placed per month">
              <div className="h-72" role="img" aria-label={`Line chart of orders placed per month over the last ${range} months`}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke={C.grid} />
                    <XAxis dataKey="label" {...axisProps} />
                    <YAxis {...axisProps} width={36} allowDecimals={false} />
                    <Tooltip cursor={{ stroke: C.axis, strokeDasharray: '3 3' }} content={<ChartTooltip format={(v) => `${v} order${v === 1 ? '' : 's'}`} />} />
                    <Line type="monotone" dataKey="orders" name="Orders" stroke={C.line} strokeWidth={2} dot={{ r: 4, fill: C.line, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <DataTable caption="Orders per month" head={['Month', 'Orders']} rows={series.map((s) => [s.label, s.orders])} />
            </Panel>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Orders by status">
              <RankBars label="Orders by status" items={[...statusCounts].sort((a, b) => b.value - a.value)} format={(v) => `${v}`} />
            </Panel>
            <Panel title="Most ordered products">
              {popular.length ? (
                <RankBars label="Most ordered products by units" items={popular.map((p) => ({ key: p.productId, label: p.name, value: p.units }))} format={(v) => `${v} unit${v === 1 ? '' : 's'}`} />
              ) : (
                <p className="text-sm muted">No products ordered yet.</p>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}

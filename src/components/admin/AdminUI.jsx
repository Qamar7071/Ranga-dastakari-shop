import { StatCard } from '../ui/StatCard'
import { DataTable, SearchInput } from '../ui/DataTable'
import { Panel } from '../ui/Panel'
import { PageHeader } from '../ui/PageHeader'

export { StatCard, SearchInput, Panel }
/** Older name for PageHeader. */
export const AdminHeader = PageHeader
/** Older name for DataTable with a `head` row. */
export const Table = DataTable

export function exportCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

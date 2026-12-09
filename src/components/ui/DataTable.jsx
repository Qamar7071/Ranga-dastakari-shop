/**
 * DataTable: a clean table shell. Either pass `columns` + `rows` (each column: { key, header, render, className })
 * or pass `head` (labels) and your own <tr> children.
 */
export function DataTable({ columns, rows, rowKey = 'id', head, children, empty, caption, minWidth = 640 }) {
  const headers = columns ? columns.map((c) => c.header) : head
  return (
    <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-soft">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-line bg-ivory/60 text-xs font-semibold uppercase tracking-wider text-muted">
          <tr>{headers.map((h, i) => <th key={`${h}-${i}`} scope="col" className="px-4 py-3">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {columns
            ? rows.map((r) => (
                <tr key={r[rowKey]} className="hover:bg-ivory/60">
                  {columns.map((c) => <td key={c.key} className={`px-4 py-3 ${c.className || ''}`}>{c.render ? c.render(r) : r[c.key]}</td>)}
                </tr>
              ))
            : children}
        </tbody>
      </table>
      {empty}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className = '' }) {
  return (
    <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`input-base !rounded-full !py-2.5 ${className}`} />
  )
}

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { AdminHeader, Table } from '../../components/admin/AdminUI'
import { Button } from '../../components/common/Button'
import { Input, Select, Toggle } from '../../components/common/Field'
import { Modal, ConfirmDialog } from '../../components/common/Modal'
import { Badge } from '../../components/common/Badge'
import { PageLoader, ErrorState, EmptyState } from '../../components/common/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { adminListCoupons, saveCoupon, deleteCoupon, normalizeCode } from '../../services/couponService'
import { formatPrice, formatDate, toDate } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'

const isoDay = (d) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) : '')

function couponState(c, now = new Date()) {
  const exp = toDate(c.expiresAt)
  if (!c.active) return { label: 'Off', tone: 'muted' }
  if (exp && exp < now) return { label: 'Expired', tone: 'danger' }
  if (c.usageLimit > 0 && (c.usedCount || 0) >= c.usageLimit) return { label: 'Used up', tone: 'danger' }
  return { label: 'Active', tone: 'sage' }
}

function CouponForm({ initial, existing, onClose, onSaved }) {
  const { toast } = useToast()
  const isNew = !initial.id
  const [f, setF] = useState({
    code: initial.code || '',
    type: initial.type || 'percent',
    value: initial.value ?? '',
    minOrder: initial.minOrder ?? 0,
    usageLimit: initial.usageLimit ?? 0,
    expiresAt: isoDay(toDate(initial.expiresAt)),
    active: initial.active ?? true,
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    const code = normalizeCode(f.code)
    const value = Number(f.value)
    if (code.length < 3 || code.length > 20) errs.code = 'Use 3–20 letters, numbers, - or _.'
    else if (isNew && existing.some((c) => c.id === code)) errs.code = 'This code already exists.'
    if (!(value > 0)) errs.value = 'Enter a value above 0.'
    else if (f.type === 'percent' && value > 90) errs.value = 'Percent discounts are capped at 90%.'
    if (!(Number(f.minOrder) >= 0)) errs.minOrder = 'Enter 0 or more.'
    if (!(Number.isInteger(Number(f.usageLimit)) && Number(f.usageLimit) >= 0)) errs.usageLimit = 'Whole number, 0 = unlimited.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    try {
      await saveCoupon(code, {
        type: f.type,
        value,
        minOrder: Number(f.minOrder),
        usageLimit: Number(f.usageLimit),
        expiresAt: f.expiresAt ? new Date(`${f.expiresAt}T23:59:59`) : null,
        active: !!f.active,
      }, isNew)
      toast({ title: isNew ? 'Coupon created' : 'Coupon saved', description: code })
      onSaved()
    } catch (err) {
      toast({ title: 'Could not save coupon', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={isNew ? 'New coupon' : `Edit ${initial.code}`} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" form="coupon-form" loading={saving}>Save</Button></>}>
      <form id="coupon-form" onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
        <Input id="code" className="sm:col-span-2" label="Code" required disabled={!isNew} value={f.code} error={errors.code} hint={isNew ? 'Customers type this at checkout. Saved in capitals.' : 'Codes cannot be renamed. Create a new one instead.'} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} />
        <Select id="type" label="Discount type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} options={[{ value: 'percent', label: 'Percent off' }, { value: 'fixed', label: 'Fixed amount off (Rs)' }]} />
        <Input id="value" type="number" min="0" label={f.type === 'percent' ? 'Percent' : 'Amount (Rs)'} required value={f.value} error={errors.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        <Input id="minOrder" type="number" min="0" label="Minimum order (Rs)" value={f.minOrder} error={errors.minOrder} onChange={(e) => setF({ ...f, minOrder: e.target.value })} />
        <Input id="usageLimit" type="number" min="0" label="Usage limit" hint="0 = unlimited" value={f.usageLimit} error={errors.usageLimit} onChange={(e) => setF({ ...f, usageLimit: e.target.value })} />
        <Input id="expiresAt" type="date" label="Expires on" hint="Leave empty for no expiry" value={f.expiresAt} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} />
        <div className="flex items-end"><Toggle id="active" label="Active" checked={f.active} onChange={(v) => setF({ ...f, active: v })} /></div>
      </form>
    </Modal>
  )
}

export default function Coupons() {
  useDocumentTitle('Coupons')
  const { data, loading, error, reload } = useAsync(adminListCoupons, [])
  const { toast } = useToast()
  const [editing, setEditing] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />
  const coupons = [...data].sort((a, b) => a.code.localeCompare(b.code))

  const remove = async () => {
    setBusy(true)
    try {
      await deleteCoupon(toDelete.id)
      toast({ title: 'Coupon deleted', description: toDelete.code })
      setToDelete(null)
      reload()
    } catch (err) {
      toast({ title: 'Could not delete', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <AdminHeader title="Coupons" description="Discount codes customers can apply in their bag. Usage is counted when you accept an order." actions={<Button size="sm" icon={Plus} onClick={() => setEditing({})}>New coupon</Button>} />
      <Table head={['Code', 'Discount', 'Min order', 'Used', 'Expires', 'Status', '']} empty={!coupons.length && <EmptyState className="m-4 border-0" title="No coupons yet" description="Create one for a sale or a loyal customer." />}>
        {coupons.map((c) => {
          const st = couponState(c)
          return (
            <tr key={c.id} className="hover:bg-cream/60">
              <td className="px-4 py-3"><span className="font-mono font-semibold">{c.code}</span>{c.isDemo && <Badge tone="muted" className="ml-2">Sample</Badge>}</td>
              <td className="px-4 py-3">{c.type === 'percent' ? `${c.value}% off` : `${formatPrice(c.value)} off`}</td>
              <td className="px-4 py-3">{c.minOrder ? formatPrice(c.minOrder) : '—'}</td>
              <td className="px-4 py-3">{c.usedCount || 0}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
              <td className="px-4 py-3 muted">{c.expiresAt ? formatDate(c.expiresAt) : 'Never'}</td>
              <td className="px-4 py-3"><Badge tone={st.tone}>{st.label}</Badge></td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button type="button" onClick={() => setEditing(c)} className="rounded-full p-2 hover:bg-beige" aria-label={`Edit ${c.code}`}><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => setToDelete(c)} className="rounded-full p-2 text-danger hover:bg-[#F6DCD6]" aria-label={`Delete ${c.code}`}><Trash2 className="size-4" /></button>
                </div>
              </td>
            </tr>
          )
        })}
      </Table>
      {editing && <CouponForm initial={editing} existing={coupons} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload() }} />}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={busy} title="Delete coupon?" message={`${toDelete?.code} will stop working immediately. Orders that already used it are not affected.`} confirmLabel="Delete" />
    </div>
  )
}

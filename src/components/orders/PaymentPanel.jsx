import { useState } from 'react'
import { Copy, CheckCircle2, Clock, Undo2, Wallet } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input } from '../ui/Field'
import { Notice } from '../ui/Feedback'
import { useSettings } from '../../context/SettingsContext'
import { useToast } from '../../context/ToastContext'
import { submitAdvance } from '../../services/orderService'
import { formatPrice, formatDateTime } from '../../utils/format'
import { friendlyFirebaseError } from '../../utils/validation'
import {
  PAYMENT_STATUS, METHOD_LABELS, TID_RE, planLabel, isAdvancePlan, advanceAmount, balanceAmount,
  orderAmount, advanceMethods, canSubmitAdvance,
} from '../../utils/payment'

export function PaymentStatusBadge({ status }) {
  const s = PAYMENT_STATUS[status] || PAYMENT_STATUS.unpaid
  return <Badge tone={s.tone}>{s.label}</Badge>
}

/** Plan, amounts and the transaction ID the customer reported. Used on both order pages. */
function PaymentLines({ order }) {
  const p = order.payment || {}
  const confirmed = order.pricing?.finalPrice != null
  const approx = confirmed ? '' : '≈ '
  return (
    <dl className="space-y-1.5 text-sm">
      <div className="flex justify-between gap-3"><dt className="muted">Plan</dt><dd className="text-right font-medium">{planLabel(p)}</dd></div>
      {isAdvancePlan(order) ? (
        <>
          <div className="flex justify-between gap-3"><dt className="muted">Advance ({p.advancePercent}%)</dt><dd className="font-semibold">{approx}{formatPrice(advanceAmount(order))}</dd></div>
          <div className="flex justify-between gap-3"><dt className="muted">On delivery</dt><dd>{approx}{formatPrice(balanceAmount(order))}</dd></div>
        </>
      ) : (
        <div className="flex justify-between gap-3"><dt className="muted">On delivery</dt><dd className="font-semibold">{approx}{formatPrice(orderAmount(order))}</dd></div>
      )}
      {p.advanceTid && (
        <div className="flex justify-between gap-3 border-t border-cream pt-1.5">
          <dt className="muted whitespace-nowrap">Transaction ID</dt>
          <dd className="text-right"><span className="font-mono font-semibold">{p.advanceTid}</span><span className="block text-xs muted">{METHOD_LABELS[p.advanceMethod]}{p.advanceSubmittedAt ? ` · ${formatDateTime(p.advanceSubmittedAt)}` : ''}</span></dd>
        </div>
      )}
    </dl>
  )
}

function CopyValue({ label, value }) {
  const { toast } = useToast()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast({ title: `${label} copied`, tone: 'info', duration: 2500 })
    } catch {
      toast({ title: 'Could not copy', description: 'Please write it down instead.', tone: 'error' })
    }
  }
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <dt className="text-xs muted">{label}</dt>
        <dd className="break-all font-mono text-sm font-semibold">{value}</dd>
      </div>
      <Button size="sm" variant="ghost" icon={Copy} onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>Copy</Button>
    </div>
  )
}

function AccountDetails({ method, payments }) {
  if (method === 'easypaisa') {
    return (
      <dl className="space-y-2 rounded-xl border border-line bg-white p-3">
        <CopyValue label="Easypaisa number" value={payments.easypaisa.number} />
        <div><dt className="text-xs muted">Account name</dt><dd className="text-sm font-semibold">{payments.easypaisa.title}</dd></div>
      </dl>
    )
  }
  return (
    <dl className="space-y-2 rounded-xl border border-line bg-white p-3">
      <div><dt className="text-xs muted">Bank</dt><dd className="text-sm font-semibold">{payments.bank.bankName}</dd></div>
      <div><dt className="text-xs muted">Account title</dt><dd className="text-sm font-semibold">{payments.bank.title}</dd></div>
      <CopyValue label="Account / IBAN" value={payments.bank.account} />
    </dl>
  )
}

/** Customer: what to pay, where to send the advance, and the form for the transaction ID. */
export function CustomerPaymentPanel({ order }) {
  const { payments } = useSettings()
  const { toast } = useToast()
  const p = order.payment || {}
  const methods = advanceMethods(payments)
  const preferred = p.advanceMethod || p.method
  const [method, setMethod] = useState(methods.includes(preferred) ? preferred : methods[0])
  const [tid, setTid] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const advance = isAdvancePlan(order)
  const confirmed = order.pricing?.finalPrice != null
  const closed = ['rejected', 'cancelled'].includes(order.status)
  const open = canSubmitAdvance(order) && methods.length > 0
  const showForm = open && (p.status === 'unpaid' || editing)

  const send = async (e) => {
    e.preventDefault()
    const value = tid.replace(/\s+/g, '')
    if (!TID_RE.test(value)) { setError('Type the transaction ID from your app: letters and numbers, 4 to 40 characters.'); return }
    setSaving(true)
    try {
      await submitAdvance(order, { method, tid: value })
      toast({ title: 'Thank you!', description: 'We will check the payment and update your order.' })
      setTid(''); setEditing(false); setError('')
    } catch (err) {
      toast({ title: 'Not sent', description: friendlyFirebaseError(err), tone: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card-surface p-6" aria-labelledby="payment-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="payment-title" className="font-semibold">Payment</h2>
        <PaymentStatusBadge status={p.status} />
      </div>
      <PaymentLines order={order} />

      {advance && !closed && (
        <div className="mt-5 space-y-4 border-t border-cream pt-5 text-sm">
          {!confirmed && (
            <p className="muted">
              Once we confirm the final price, the exact advance and our {methods.map((m) => METHOD_LABELS[m]).join(' / ') || 'account'} details appear here.
              Please do not send money before that.
            </p>
          )}
          {canSubmitAdvance(order) && methods.length === 0 && (
            <p className="muted">Our account details are not on the website yet. Please ask us on WhatsApp where to send the advance.</p>
          )}
          {p.status === 'advance_submitted' && !editing && (
            <Notice tone="warn" icon={Clock}>
              We are checking your payment. This page changes to "Advance received" once it shows in our account.
              {open && <button type="button" className="mt-1 block font-semibold underline underline-offset-2" onClick={() => setEditing(true)}>Correct the transaction ID</button>}
            </Notice>
          )}
          {showForm && (
            <form onSubmit={send} className="space-y-4" noValidate>
              <p>
                Send <strong>{formatPrice(advanceAmount(order))}</strong> from your own {methods.length > 1 ? 'Easypaisa or banking' : METHOD_LABELS[methods[0]]} app, then type the transaction ID below.
                The website does not take the money itself.
              </p>
              {methods.length > 1 && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">I am sending it by</legend>
                  <div className="flex flex-wrap gap-2">
                    {methods.map((m) => (
                      <label key={m} className={`inline-flex cursor-pointer items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-terracotta-dark ${method === m ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white hover:border-chocolate/40'}`}>
                        <input type="radio" name="advance-method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                        {METHOD_LABELS[m]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <AccountDetails method={method} payments={payments} />
              <Input
                id="advance-tid"
                label="Transaction ID"
                required
                autoComplete="off"
                inputClassName="font-mono"
                placeholder="e.g. 41234567890"
                value={tid}
                onChange={(e) => { setTid(e.target.value); setError('') }}
                error={error}
                hint="It is in the confirmation message or receipt your app shows after sending."
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="accent" icon={Wallet} loading={saving}>I have sent the advance</Button>
                {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(false); setError('') }}>Keep the old one</Button>}
              </div>
            </form>
          )}
          {p.status === 'advance_paid' && (
            <Notice tone="success" icon={CheckCircle2}>Advance received, thank you. Please pay the remaining {formatPrice(balanceAmount(order))} when your order arrives.</Notice>
          )}
        </div>
      )}
      {p.status === 'paid' && <Notice className="mt-5" tone="success" icon={CheckCircle2}>Fully paid. Thank you!</Notice>}
    </section>
  )
}

/** Owner: check the reported transaction in your own account, then mark it received. */
export function AdminPaymentPanel({ order, busy, onSet }) {
  const p = order.payment || {}
  const advance = isAdvancePlan(order)
  const status = p.status || 'unpaid'
  const back = status === 'paid' ? (advance ? 'advance_paid' : 'unpaid') : (p.advanceTid ? 'advance_submitted' : 'unpaid')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2"><PaymentStatusBadge status={status} /></div>
      <PaymentLines order={order} />
      {advance && status === 'advance_submitted' && (
        <p className="text-xs muted">Open your {p.advanceMethod === 'bank' ? 'banking' : 'Easypaisa'} app and find this transaction ID before marking it received.</p>
      )}
      {advance && order.pricing?.finalPrice == null && (
        <p className="text-xs muted">The customer sees how much to send once you confirm the price.</p>
      )}
      <div className="flex flex-wrap gap-2">
        {advance && ['unpaid', 'advance_submitted'].includes(status) && (
          <Button size="sm" variant="secondary" icon={CheckCircle2} loading={busy === 'pay'} onClick={() => onSet('advance_paid', 'Advance marked as received')}>Advance received</Button>
        )}
        {status !== 'paid' && (advance ? status === 'advance_paid' : true) && (
          <Button size="sm" variant="secondary" icon={CheckCircle2} loading={busy === 'pay'} onClick={() => onSet('paid', 'Marked as fully paid')}>Mark fully paid</Button>
        )}
        {status !== 'unpaid' && status !== 'advance_submitted' && (
          <Button size="sm" variant="ghost" icon={Undo2} loading={busy === 'pay'} onClick={() => onSet(back, 'Payment status changed back')}>Undo</Button>
        )}
      </div>
    </div>
  )
}

/**
 * Payment plans. No money moves through the website and no payment gateway is connected:
 * the customer pays in their own Easypaisa or banking app, types the transaction ID on their
 * order page, and the owner checks it in her account before marking it received.
 *
 *   advance  part now (by Easypaisa or bank transfer) once the price is confirmed, the rest on delivery
 *   cod      everything in cash on delivery
 *   whatsapp older orders: payment agreed on WhatsApp
 */

export const DEFAULT_PAYMENTS = {
  advancePercent: 50,
  allowCod: true,
  easypaisa: { title: '', number: '' },
  bank: { bankName: '', title: '', account: '' },
}

export const METHOD_LABELS = {
  easypaisa: 'Easypaisa',
  bank: 'Bank transfer',
  cod: 'Cash on delivery',
  whatsapp: 'Confirm on WhatsApp',
}

export const PAYMENT_STATUS = {
  unpaid: { label: 'Unpaid', tone: 'muted' },
  advance_submitted: { label: 'Advance sent, being checked', tone: 'amber' },
  advance_paid: { label: 'Advance received', tone: 'blue' },
  paid: { label: 'Fully paid', tone: 'green' },
}

/** Which ways of paying the advance the owner has set up (only those with account details). */
export function advanceMethods(payments = DEFAULT_PAYMENTS) {
  const out = []
  if (payments.easypaisa?.number?.trim()) out.push('easypaisa')
  if (payments.bank?.account?.trim()) out.push('bank')
  return out
}

/** The plans a customer can choose at checkout. Cash on delivery stays when nothing else is set up. */
export function checkoutPlans(payments = DEFAULT_PAYMENTS) {
  const plans = []
  if (advanceMethods(payments).length && payments.advancePercent > 0) plans.push('advance')
  if (payments.allowCod || !plans.length) plans.push('cod')
  return plans
}

/** "Easypaisa or bank transfer": the ways to send the advance, for use inside a sentence. */
export const advanceVia = (payments) => advanceMethods(payments).map((m) => (m === 'bank' ? 'bank transfer' : METHOD_LABELS[m])).join(' or ')

/** A few words for the footer and trust strip: the ways customers can pay at this shop. */
export function shopPaymentShort(payments = DEFAULT_PAYMENTS) {
  const plans = checkoutPlans(payments)
  if (plans[0] !== 'advance') return 'Cash on delivery'
  return `${payments.advancePercent}% advance, rest on delivery`
}

/** One sentence for the bag and the Studio: how paying works, honestly (nothing is charged online). */
export function shopPaymentSentence(payments = DEFAULT_PAYMENTS) {
  const plans = checkoutPlans(payments)
  if (plans[0] !== 'advance') return 'Nothing is charged online; you pay cash on delivery.'
  return `Nothing is charged online. After we confirm the price you send a ${payments.advancePercent}% advance by ${advanceVia(payments)}, and pay the rest on delivery.`
    + (plans.includes('cod') ? ' Full cash on delivery is also available.' : '')
}

export const percentOf = (amount, percent) => Math.round((amount * (percent || 0)) / 100)

/** The order's amount: the confirmed price once the owner has set it, else the estimate. */
export const orderAmount = (order) => order.pricing?.finalPrice ?? order.pricing?.estimatedTotal ?? 0
export const isAdvancePlan = (order) => order.payment?.plan === 'advance'
export const advanceAmount = (order) => (isAdvancePlan(order) ? percentOf(orderAmount(order), order.payment.advancePercent) : 0)
export const balanceAmount = (order) => orderAmount(order) - advanceAmount(order)

const CLOSED = ['received', 'rejected', 'cancelled']
/** The customer can send (or correct) the advance once the price is confirmed and until the owner has checked it. */
export function canSubmitAdvance(order) {
  return isAdvancePlan(order)
    && order.pricing?.finalPrice != null
    && !CLOSED.includes(order.status)
    && ['unpaid', 'advance_submitted'].includes(order.payment?.status)
}

/** One line for lists, WhatsApp messages and emails. */
export function planLabel(payment = {}) {
  if (payment.plan === 'advance') {
    const via = METHOD_LABELS[payment.advanceMethod || payment.method] || 'Easypaisa or bank'
    return `${payment.advancePercent}% advance by ${via}, rest on delivery`
  }
  return METHOD_LABELS[payment.method] || METHOD_LABELS.cod
}

export const paymentStatusLabel = (status) => PAYMENT_STATUS[status]?.label || PAYMENT_STATUS.unpaid.label

/** Transaction IDs: letters, digits and dashes, 4–40 characters. */
export const TID_RE = /^[A-Za-z0-9-]{4,40}$/

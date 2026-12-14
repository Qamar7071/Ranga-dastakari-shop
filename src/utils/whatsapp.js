import { formatPrice } from './format'
import { statusLabel } from './orderStatus'
import { planLabel, isAdvancePlan, advanceAmount, balanceAmount } from './payment'

/** Normalise a Pakistani (or international) number to wa.me digits. */
export function normalizePhone(phone = '') {
  let d = String(phone).replace(/\D/g, '')
  if (!d) return ''
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0')) d = `92${d.slice(1)}`
  if (d.length === 10 && d.startsWith('3')) d = `92${d}`
  return d
}

export function waLink(phone, text = '') {
  const digits = normalizePhone(phone)
  if (!digits) return ''
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function orderConfirmationText(order, storeName = 'Rang-o-Dastakari') {
  const lines = [
    `Assalam o Alaikum ${storeName}!`,
    `I have placed order *${order.orderCode}*.`,
    ...order.items.map((i) => `• ${i.name} × ${i.qty}`),
    `Estimated total: ${formatPrice(order.pricing?.estimatedTotal)}`,
    `Payment: ${planLabel(order.payment)}`,
    'Please confirm my order. Thank you!',
  ]
  return lines.join('\n')
}

export function statusUpdateText(order, storeName = 'Rang-o-Dastakari') {
  const name = order.customer?.name?.split(' ')[0] || ''
  const lines = [`Assalam o Alaikum ${name}!`, `Your ${storeName} order *${order.orderCode}* is now: *${statusLabel(order.status)}*.`]
  if (order.pricing?.finalPrice != null) {
    lines.push(`Confirmed price: ${formatPrice(order.pricing.finalPrice)}`)
    if (isAdvancePlan(order) && order.payment?.status === 'unpaid' && !['rejected', 'cancelled'].includes(order.status)) {
      lines.push(`Advance to send: ${formatPrice(advanceAmount(order))} (the rest, ${formatPrice(balanceAmount(order))}, on delivery). Our account details are on your order page.`)
    }
  }
  if (order.status === 'rejected' && order.rejectionReason) lines.push(`Reason: ${order.rejectionReason}`)
  if (order.delivery?.trackingNo) lines.push(`Tracking no: ${order.delivery.trackingNo}`)
  lines.push('You can track it any time from your account. Thank you!')
  return lines.join('\n')
}

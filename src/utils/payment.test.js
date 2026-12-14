import { describe, it, expect } from 'vitest'
import {
  DEFAULT_PAYMENTS, advanceMethods, checkoutPlans, percentOf, advanceAmount, balanceAmount,
  canSubmitAdvance, planLabel, paymentStatusLabel, TID_RE, shopPaymentShort, shopPaymentSentence,
} from './payment'

const withAccounts = {
  ...DEFAULT_PAYMENTS,
  easypaisa: { title: 'Owner', number: '03001234567' },
  bank: { bankName: 'Bank', title: 'Owner', account: 'PK00TEST' },
}
const order = (over = {}) => ({
  status: 'confirmed',
  pricing: { estimatedTotal: 3001, finalPrice: 3000 },
  payment: { plan: 'advance', method: 'easypaisa', advancePercent: 50, status: 'unpaid' },
  ...over,
})

describe('payment plans', () => {
  it('offers the advance only when an account is set up and the share is above 0', () => {
    expect(advanceMethods(DEFAULT_PAYMENTS)).toEqual([])
    expect(checkoutPlans(DEFAULT_PAYMENTS)).toEqual(['cod'])
    expect(advanceMethods(withAccounts)).toEqual(['easypaisa', 'bank'])
    expect(checkoutPlans(withAccounts)).toEqual(['advance', 'cod'])
    expect(checkoutPlans({ ...withAccounts, allowCod: false })).toEqual(['advance'])
    expect(checkoutPlans({ ...withAccounts, advancePercent: 0, allowCod: false })).toEqual(['cod'])
  })
  it('splits the confirmed price, or the estimate before confirmation', () => {
    expect(percentOf(2551, 50)).toBe(1276)
    expect(advanceAmount(order())).toBe(1500)
    expect(balanceAmount(order())).toBe(1500)
    const est = order({ pricing: { estimatedTotal: 2000, finalPrice: null } })
    expect(advanceAmount(est) + balanceAmount(est)).toBe(2000)
    const cod = order({ payment: { plan: 'cod', method: 'cod', advancePercent: 0, status: 'unpaid' } })
    expect(advanceAmount(cod)).toBe(0)
    expect(balanceAmount(cod)).toBe(3000)
  })
  it('lets the customer report the advance only after confirmation and before it is checked', () => {
    expect(canSubmitAdvance(order())).toBe(true)
    expect(canSubmitAdvance(order({ payment: { ...order().payment, status: 'advance_submitted' } }))).toBe(true)
    expect(canSubmitAdvance(order({ pricing: { estimatedTotal: 3000, finalPrice: null } }))).toBe(false)
    expect(canSubmitAdvance(order({ status: 'cancelled' }))).toBe(false)
    expect(canSubmitAdvance(order({ payment: { ...order().payment, status: 'advance_paid' } }))).toBe(false)
  })
  it('labels plans for old and new orders', () => {
    expect(planLabel({ method: 'cod', status: 'unpaid' })).toBe('Cash on delivery')
    expect(planLabel({ method: 'whatsapp', status: 'unpaid' })).toBe('Confirm on WhatsApp')
    expect(planLabel(order().payment)).toBe('50% advance by Easypaisa, rest on delivery')
    expect(planLabel({ ...order().payment, advanceMethod: 'bank' })).toBe('50% advance by Bank transfer, rest on delivery')
    expect(paymentStatusLabel('advance_submitted')).toBe('Advance sent, being checked')
    expect(paymentStatusLabel(undefined)).toBe('Unpaid')
  })
  it('accepts plausible transaction IDs only', () => {
    expect(TID_RE.test('41234567890')).toBe(true)
    expect(TID_RE.test('FT-2026-ABC')).toBe(true)
    expect(TID_RE.test('12')).toBe(false)
    expect(TID_RE.test('<script>')).toBe(false)
  })
  it('describes how to pay at this shop in plain words', () => {
    expect(shopPaymentShort(DEFAULT_PAYMENTS)).toBe('Cash on delivery')
    expect(shopPaymentSentence(DEFAULT_PAYMENTS)).toBe('Nothing is charged online; you pay cash on delivery.')
    expect(shopPaymentShort(withAccounts)).toBe('50% advance, rest on delivery')
    expect(shopPaymentSentence(withAccounts)).toContain('50% advance by Easypaisa or bank transfer')
    expect(shopPaymentSentence(withAccounts)).toContain('Full cash on delivery is also available.')
    expect(shopPaymentSentence({ ...withAccounts, allowCod: false })).not.toContain('Full cash on delivery')
  })
})

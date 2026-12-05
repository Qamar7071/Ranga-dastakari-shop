import { describe, it, expect } from 'vitest'
import { hasUnreadChat, countUnreadChats } from './chat'

const at = (m) => new Date(2026, 11, 5, 12, m)

describe('order chat unread state', () => {
  it('no chat yet means nothing unread', () => {
    expect(hasUnreadChat({}, 'admin')).toBe(false)
    expect(hasUnreadChat({ chat: {} }, 'customer')).toBe(false)
  })
  it('a customer message is unread for the owner until the owner opens it', () => {
    const order = { chat: { lastBy: 'customer', lastAt: at(10), customerSeenAt: at(10) } }
    expect(hasUnreadChat(order, 'admin')).toBe(true)
    expect(hasUnreadChat(order, 'customer')).toBe(false)
    expect(hasUnreadChat({ chat: { ...order.chat, adminSeenAt: at(11) } }, 'admin')).toBe(false)
  })
  it('an owner reply is unread for the customer until they open it', () => {
    const order = { chat: { lastBy: 'admin', lastAt: at(20), customerSeenAt: at(5), adminSeenAt: at(20) } }
    expect(hasUnreadChat(order, 'customer')).toBe(true)
    expect(hasUnreadChat(order, 'admin')).toBe(false)
  })
  it('counts orders with unread messages', () => {
    const orders = [
      { chat: { lastBy: 'customer', lastAt: at(1) } },
      { chat: { lastBy: 'admin', lastAt: at(2) } },
      { chat: { lastBy: 'customer', lastAt: at(3), adminSeenAt: at(4) } },
      {},
    ]
    expect(countUnreadChats(orders, 'admin')).toBe(1)
    expect(countUnreadChats(orders, 'customer')).toBe(1)
  })
})

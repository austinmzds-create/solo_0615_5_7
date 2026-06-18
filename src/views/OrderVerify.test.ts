import { describe, it, expect, beforeEach } from 'vitest'
import {
  store,
  orderStore,
  ticketStore,
  stats,
  resetStore,
  type Order
} from '../mock/ticketData'

function findPendingOrder(): Order {
  const o = store.orders.find(o => o.status === 'pending')
  if (!o) throw new Error('no pending order in fixture')
  return o
}

function getTicketStock(ticketTypeId: string): number {
  const t = ticketStore.all().find(t => t.id === ticketTypeId)
  if (!t) throw new Error(`ticket type ${ticketTypeId} not found`)
  return t.stock
}

describe('订单核销-退款联动回归测试', () => {
  beforeEach(() => {
    resetStore()
  })

  describe('待核销订单退款后状态变为已退款', () => {
    it('pending 订单调用 refund 后 status 应变为 refunded', () => {
      const order = findPendingOrder()
      const result = orderStore.refund(order.id)

      expect(result).not.toBeNull()
      expect(result!.status).toBe('refunded')
    })

    it('store 中对应订单的 status 也应同步为 refunded', () => {
      const order = findPendingOrder()
      orderStore.refund(order.id)

      const inStore = store.orders.find(o => o.id === order.id)
      expect(inStore!.status).toBe('refunded')
    })

    it('已退款订单再次 refund 应返回 null 且状态不变', () => {
      const order = findPendingOrder()
      orderStore.refund(order.id)

      const result = orderStore.refund(order.id)
      expect(result).toBeNull()

      const inStore = store.orders.find(o => o.id === order.id)
      expect(inStore!.status).toBe('refunded')
    })

    it('已核销订单退款后 status 也应变为 refunded', () => {
      const usedOrder = store.orders.find(o => o.status === 'used')
      if (!usedOrder) return

      const result = orderStore.refund(usedOrder.id)
      expect(result).not.toBeNull()
      expect(result!.status).toBe('refunded')
    })
  })

  describe('退款后首页待核销数减少', () => {
    it('pending 订单退款后 pendingVerify 应减少对应数量', () => {
      const before = stats.pendingVerify.value
      const order = findPendingOrder()

      orderStore.refund(order.id)

      const after = stats.pendingVerify.value
      expect(after).toBe(before - order.quantity)
    })

    it('连续退款多个 pending 订单后 pendingVerify 应累计减少', () => {
      const before = stats.pendingVerify.value
      const pendingOrders = store.orders.filter(o => o.status === 'pending')
      const totalRefundQty = pendingOrders.reduce((s, o) => s + o.quantity, 0)

      for (const o of pendingOrders) {
        orderStore.refund(o.id)
      }

      expect(stats.pendingVerify.value).toBe(before - totalRefundQty)
    })

    it('退款 used 订单不影响 pendingVerify（因为 used 不计入待核销）', () => {
      const before = stats.pendingVerify.value
      const usedOrder = store.orders.find(o => o.status === 'used')
      if (!usedOrder) return

      orderStore.refund(usedOrder.id)

      expect(stats.pendingVerify.value).toBe(before)
    })

    it('全部 pending 订单退款后 pendingVerify 应为 0', () => {
      const pendingOrders = store.orders.filter(o => o.status === 'pending')
      for (const o of pendingOrders) {
        orderStore.refund(o.id)
      }

      expect(stats.pendingVerify.value).toBe(0)
    })
  })

  describe('退款后票种库存不被二次扣减', () => {
    it('pending 订单退款后对应票种库存应保持不变', () => {
      const order = findPendingOrder()
      const stockBefore = getTicketStock(order.ticketTypeId)

      orderStore.refund(order.id)

      const stockAfter = getTicketStock(order.ticketTypeId)
      expect(stockAfter).toBe(stockBefore)
    })

    it('used 订单退款后对应票种库存也应保持不变', () => {
      const usedOrder = store.orders.find(o => o.status === 'used')
      if (!usedOrder) return
      const stockBefore = getTicketStock(usedOrder.ticketTypeId)

      orderStore.refund(usedOrder.id)

      const stockAfter = getTicketStock(usedOrder.ticketTypeId)
      expect(stockAfter).toBe(stockBefore)
    })

    it('连续退款多个订单后所有相关票种库存均不变', () => {
      const allOrders = store.orders.filter(o => o.status !== 'refunded')
      const stockMapBefore = new Map<string, number>()
      for (const o of allOrders) {
        if (!stockMapBefore.has(o.ticketTypeId)) {
          stockMapBefore.set(o.ticketTypeId, getTicketStock(o.ticketTypeId))
        }
      }

      for (const o of allOrders) {
        orderStore.refund(o.id)
      }

      for (const [ticketTypeId, stockBefore] of stockMapBefore) {
        expect(getTicketStock(ticketTypeId)).toBe(stockBefore)
      }
    })

    it('退款不应影响无关联票种的库存', () => {
      const order = findPendingOrder()
      const unrelatedTicket = ticketStore.all().find(t => t.id !== order.ticketTypeId)
      if (!unrelatedTicket) return
      const stockBefore = unrelatedTicket.stock

      orderStore.refund(order.id)

      const stockAfter = ticketStore.all().find(t => t.id === unrelatedTicket.id)!.stock
      expect(stockAfter).toBe(stockBefore)
    })
  })
})

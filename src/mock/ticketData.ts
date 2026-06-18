import { reactive, computed } from 'vue'

export interface MockUser {
  username: string
  password: string
  name: string
  role: string
  roleLabel: string
}

export const mockUsers: MockUser[] = [
  {
    username: 'admin',
    password: '123456',
    name: '管理员',
    role: 'admin',
    roleLabel: '系统管理员'
  },
  {
    username: 'operator',
    password: '123456',
    name: '售票员',
    role: 'operator',
    roleLabel: '售票操作员'
  },
  {
    username: 'checker',
    password: '123456',
    name: '检票员',
    role: 'checker',
    roleLabel: '检票核销员'
  }
]

export const LOW_STOCK_THRESHOLD = 50

export interface TicketType {
  id: string
  name: string
  scenicSpot: string
  price: number
  stock: number
  lowStockThreshold?: number
  description: string
  status: 'on' | 'off'
  createdAt: string
}

export function isLowStock(ticket: TicketType): boolean {
  const threshold = ticket.lowStockThreshold ?? LOW_STOCK_THRESHOLD
  return ticket.stock <= threshold
}

export interface Order {
  id: string
  ticketTypeId: string
  ticketTypeName: string
  scenicSpot: string
  visitorName: string
  visitorPhone: string
  idCard: string
  quantity: number
  totalPrice: number
  status: 'pending' | 'used' | 'refunded'
  createdAt: string
  usedAt?: string
}

export interface Reservation {
  id: string
  ticketTypeId: string
  ticketTypeName: string
  scenicSpot: string
  visitorName: string
  visitorPhone: string
  visitDate: string
  quantity: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'converted'
  createdAt: string
}

// function genId(prefix: string): string {
//   return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
// }

function todayStr(): string {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function isToday(dateStr: string): boolean {
  return dateStr.startsWith(todayStr())
}

const initialTicketTypes: TicketType[] = [
  {
    id: 'TT001',
    name: '成人通票',
    scenicSpot: '张家界国家森林公园',
    price: 228,
    stock: 500,
    lowStockThreshold: 100,
    description: '包含所有景点的全天游览',
    status: 'on',
    createdAt: '2026-06-10 09:00:00'
  },
  {
    id: 'TT002',
    name: '学生优惠票',
    scenicSpot: '张家界国家森林公园',
    price: 128,
    stock: 300,
    lowStockThreshold: 80,
    description: '凭有效学生证购买',
    status: 'on',
    createdAt: '2026-06-10 09:00:00'
  },
  {
    id: 'TT003',
    name: '儿童票',
    scenicSpot: '张家界国家森林公园',
    price: 88,
    stock: 200,
    lowStockThreshold: 60,
    description: '1.2米-1.5米儿童适用',
    status: 'on',
    createdAt: '2026-06-10 09:00:00'
  },
  {
    id: 'TT004',
    name: '老人优待票',
    scenicSpot: '张家界国家森林公园',
    price: 68,
    stock: 45,
    lowStockThreshold: 50,
    description: '65周岁以上老人凭身份证',
    status: 'on',
    createdAt: '2026-06-10 09:00:00'
  },
  {
    id: 'TT005',
    name: 'VIP快速通道票',
    scenicSpot: '张家界国家森林公园',
    price: 398,
    stock: 30,
    lowStockThreshold: 50,
    description: '含快速通道及导览服务',
    status: 'on',
    createdAt: '2026-06-12 14:00:00'
  }
]

const today = todayStr()
const initialOrders: Order[] = [
  {
    id: 'ORD2026061800001',
    ticketTypeId: 'TT001',
    ticketTypeName: '成人通票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '张三',
    visitorPhone: '13800138001',
    idCard: '4301**********0101',
    quantity: 2,
    totalPrice: 456,
    status: 'pending',
    createdAt: `${today} 08:30:00`
  },
  {
    id: 'ORD2026061800002',
    ticketTypeId: 'TT002',
    ticketTypeName: '学生优惠票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '李四',
    visitorPhone: '13800138002',
    idCard: '4301**********0102',
    quantity: 1,
    totalPrice: 128,
    status: 'used',
    createdAt: `${today} 09:15:00`,
    usedAt: `${today} 09:45:00`
  },
  {
    id: 'ORD2026061800003',
    ticketTypeId: 'TT003',
    ticketTypeName: '儿童票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '王五',
    visitorPhone: '13800138003',
    idCard: '4301**********0103',
    quantity: 3,
    totalPrice: 264,
    status: 'pending',
    createdAt: `${today} 10:00:00`
  },
  {
    id: 'ORD2026061800004',
    ticketTypeId: 'TT005',
    ticketTypeName: 'VIP快速通道票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '赵六',
    visitorPhone: '13800138004',
    idCard: '4301**********0104',
    quantity: 1,
    totalPrice: 398,
    status: 'pending',
    createdAt: `${today} 10:30:00`
  },
  {
    id: 'ORD2026061800005',
    ticketTypeId: 'TT001',
    ticketTypeName: '成人通票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '钱七',
    visitorPhone: '13800138005',
    idCard: '4301**********0105',
    quantity: 4,
    totalPrice: 912,
    status: 'used',
    createdAt: `${today} 11:00:00`,
    usedAt: `${today} 11:20:00`
  },
  {
    id: 'ORD2026061700001',
    ticketTypeId: 'TT001',
    ticketTypeName: '成人通票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '孙八',
    visitorPhone: '13800138006',
    idCard: '4301**********0106',
    quantity: 2,
    totalPrice: 456,
    status: 'used',
    createdAt: '2026-06-17 14:00:00',
    usedAt: '2026-06-17 14:30:00'
  }
]

const initialReservations: Reservation[] = [
  {
    id: 'RES2026061800001',
    ticketTypeId: 'TT001',
    ticketTypeName: '成人通票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '刘一',
    visitorPhone: '13900139001',
    visitDate: today,
    quantity: 2,
    status: 'confirmed',
    createdAt: `${today} 07:00:00`
  },
  {
    id: 'RES2026061800002',
    ticketTypeId: 'TT004',
    ticketTypeName: '老人优待票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '陈二',
    visitorPhone: '13900139002',
    visitDate: today,
    quantity: 1,
    status: 'pending',
    createdAt: `${today} 08:00:00`
  },
  {
    id: 'RES2026061800003',
    ticketTypeId: 'TT002',
    ticketTypeName: '学生优惠票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '周九',
    visitorPhone: '13900139003',
    visitDate: today,
    quantity: 3,
    status: 'confirmed',
    createdAt: `${today} 09:00:00`
  },
  {
    id: 'RES2026061900001',
    ticketTypeId: 'TT001',
    ticketTypeName: '成人通票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '吴十',
    visitorPhone: '13900139004',
    visitDate: '2026-06-19',
    quantity: 5,
    status: 'pending',
    createdAt: `${today} 10:00:00`
  },
  {
    id: 'RES2026062000001',
    ticketTypeId: 'TT005',
    ticketTypeName: 'VIP快速通道票',
    scenicSpot: '张家界国家森林公园',
    visitorName: '郑十一',
    visitorPhone: '13900139005',
    visitDate: '2026-06-20',
    quantity: 2,
    status: 'confirmed',
    createdAt: `${today} 11:00:00`
  }
]

export const store = reactive({
  ticketTypes: [...initialTicketTypes],
  orders: [...initialOrders],
  reservations: [...initialReservations]
})

export const ticketStore = {
  all() {
    return store.ticketTypes
  },
  add(data: Omit<TicketType, 'id' | 'createdAt'>) {
    const now = new Date()
    const pad = (n: number) => n.toString().padStart(2, '0')
    const ticket: TicketType = {
      ...data,
      id: 'TT' + (store.ticketTypes.length + 1).toString().padStart(3, '0'),
      createdAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    }
    store.ticketTypes.push(ticket)
    return ticket
  },
  update(id: string, data: Partial<Omit<TicketType, 'id' | 'createdAt'>>) {
    const idx = store.ticketTypes.findIndex(t => t.id === id)
    if (idx !== -1) {
      store.ticketTypes[idx] = { ...store.ticketTypes[idx], ...data }
      return store.ticketTypes[idx]
    }
    return null
  },
  remove(id: string) {
    const idx = store.ticketTypes.findIndex(t => t.id === id)
    if (idx !== -1) {
      store.ticketTypes.splice(idx, 1)
      return true
    }
    return false
  },
  toggleStatus(id: string) {
    const t = store.ticketTypes.find(x => x.id === id)
    if (t) {
      t.status = t.status === 'on' ? 'off' : 'on'
    }
  }
}

export const orderStore = {
  all() {
    return store.orders
  },
  create(data: Omit<Order, 'id' | 'createdAt' | 'status'>) {
    const now = new Date()
    const pad = (n: number) => n.toString().padStart(2, '0')
    const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
    const todayCount = store.orders.filter(o => o.createdAt.startsWith(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`)).length
    const seq = (todayCount + 1).toString().padStart(5, '0')
    const order: Order = {
      ...data,
      id: `ORD${datePart}${seq}`,
      status: 'pending',
      createdAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    }
    store.orders.push(order)
    return order
  },
  verify(id: string) {
    const order = store.orders.find(o => o.id === id)
    if (order && order.status === 'pending') {
      order.status = 'used'
      const now = new Date()
      const pad = (n: number) => n.toString().padStart(2, '0')
      order.usedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      return order
    }
    return null
  },
  refund(id: string) {
    const order = store.orders.find(o => o.id === id)
    if (order && order.status !== 'refunded') {
      order.status = 'refunded'
      return order
    }
    return null
  }
}

export const reservationStore = {
  all() {
    return store.reservations
  },
  create(data: Omit<Reservation, 'id' | 'createdAt' | 'status'>) {
    const now = new Date()
    const pad = (n: number) => n.toString().padStart(2, '0')
    const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
    const todayCount = store.reservations.filter(r => r.createdAt.startsWith(`${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`)).length
    const seq = (todayCount + 1).toString().padStart(5, '0')
    const reservation: Reservation = {
      ...data,
      id: `RES${datePart}${seq}`,
      status: 'pending',
      createdAt: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    }
    store.reservations.push(reservation)
    return reservation
  },
  confirm(id: string) {
    const r = store.reservations.find(x => x.id === id)
    if (r && r.status === 'pending') {
      r.status = 'confirmed'
      return r
    }
    return null
  },
  cancel(id: string) {
    const r = store.reservations.find(x => x.id === id)
    if (r && r.status !== 'cancelled') {
      r.status = 'cancelled'
      return r
    }
    return null
  },
  convert(id: string) {
    const r = store.reservations.find(x => x.id === id)
    if (r && r.status === 'confirmed') {
      r.status = 'converted'
      return r
    }
    return null
  }
}

export const stats = {
  todaySalesCount: computed(() => {
    return store.orders
      .filter(o => isToday(o.createdAt) && o.status !== 'refunded')
      .reduce((sum, o) => sum + o.quantity, 0)
  }),
  todaySalesAmount: computed(() => {
    return store.orders
      .filter(o => isToday(o.createdAt) && o.status !== 'refunded')
      .reduce((sum, o) => sum + o.totalPrice, 0)
  }),
  pendingVerify: computed(() => {
    return store.orders
      .filter(o => o.status === 'pending')
      .reduce((sum, o) => sum + o.quantity, 0)
  }),
  todayReservations: computed(() => {
    return store.reservations
      .filter(r => r.visitDate === todayStr() && r.status !== 'cancelled' && r.status !== 'converted')
      .reduce((sum, r) => sum + r.quantity, 0)
  }),
  pendingReservations: computed(() => {
    return store.reservations
      .filter(r => r.status === 'pending')
      .reduce((sum, r) => sum + r.quantity, 0)
  }),
  todayVerified: computed(() => {
    return store.orders
      .filter(o => o.usedAt && isToday(o.usedAt))
      .reduce((sum, o) => sum + o.quantity, 0)
  }),
  salesByTicketType: computed(() => {
    const map = new Map<string, { name: string; count: number; amount: number }>()
    store.orders
      .filter(o => isToday(o.createdAt))
      .forEach(o => {
        const existing = map.get(o.ticketTypeId)
        if (existing) {
          existing.count += o.quantity
          existing.amount += o.totalPrice
        } else {
          map.set(o.ticketTypeId, { name: o.ticketTypeName, count: o.quantity, amount: o.totalPrice })
        }
      })
    return Array.from(map.values())
  }),
  recentOrders: computed(() => {
    return [...store.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  }),
  recentReservations: computed(() => {
    return [...store.reservations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  }),
  lowStockCount: computed(() => {
    return store.ticketTypes.filter(t => t.status === 'on' && isLowStock(t)).length
  }),
  lowStockTickets: computed(() => {
    return store.ticketTypes
      .filter(t => t.status === 'on' && isLowStock(t))
      .sort((a, b) => a.stock - b.stock)
  })
}

const _snapTicketTypes = JSON.stringify(initialTicketTypes)
const _snapOrders = JSON.stringify(initialOrders)
const _snapReservations = JSON.stringify(initialReservations)

export function resetStore() {
  store.ticketTypes.splice(0, store.ticketTypes.length, ...JSON.parse(_snapTicketTypes))
  store.orders.splice(0, store.orders.length, ...JSON.parse(_snapOrders))
  store.reservations.splice(0, store.reservations.length, ...JSON.parse(_snapReservations))
}

export { todayStr, isToday }

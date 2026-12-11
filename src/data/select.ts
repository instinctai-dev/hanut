import type { Database, Merchant, Order, Product, Variant } from './types'

export interface CartLineFull {
  variant: Variant
  product: Product
  qty: number
  lineTotal: number
}

export interface CartGroup {
  merchant: Merchant
  lines: CartLineFull[]
  subtotal: number
  shipping: number
  freeShipping: boolean
}

export function cartGroups(db: Database): CartGroup[] {
  const groups = new Map<string, CartLineFull[]>()
  db.cart.forEach((l) => {
    const variant = db.variants.find(v => v.id === l.variantId)
    if (!variant) return
    const product = db.products.find(p => p.id === variant.productId)
    if (!product) return
    const arr = groups.get(product.merchantId) ?? []
    arr.push({ variant, product, qty: l.qty, lineTotal: variant.price * l.qty })
    groups.set(product.merchantId, arr)
  })
  return Array.from(groups.entries())
    .map(([merchantId, lines]) => {
      const merchant = db.merchants.find(m => m.id === merchantId)!
      const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
      const freeShipping = subtotal >= merchant.freeShippingOver
      return { merchant, lines, subtotal, shipping: freeShipping ? 0 : merchant.shippingFee, freeShipping }
    })
    .filter(g => g.merchant)
}

export function cartTotals(db: Database) {
  const groups = cartGroups(db)
  const subtotal = groups.reduce((s, g) => s + g.subtotal, 0)
  const shipping = groups.reduce((s, g) => s + g.shipping, 0)
  const count = db.cart.reduce((s, l) => s + l.qty, 0)
  return { groups, subtotal, shipping, count, total: subtotal + shipping }
}

export function merchantOrders(db: Database, merchantId: string): Order[] {
  return db.orders.filter(o => o.items.some(it => it.merchantId === merchantId))
}

export function merchantItems(db: Database, merchantId: string) {
  return db.orders.flatMap(o => o.items.filter(it => it.merchantId === merchantId).map(it => ({ ...it, order: o })))
}

export function merchantStats(db: Database, merchantId: string) {
  const items = merchantItems(db, merchantId).filter(it => it.order.status !== 'cancelled')
  const sales = items.reduce((s, it) => s + it.lineTotal, 0)
  const ordersCount = new Set(items.map(it => it.orderId)).size
  const units = items.reduce((s, it) => s + it.qty, 0)
  const avg = ordersCount ? sales / ordersCount : 0
  const commission = items.reduce((s, it) => s + it.commissionAmount, 0)

  const days: Array<{ date: string; value: number }> = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    days.push({ date: key, value: 0 })
  }
  items.forEach((it) => {
    const key = it.order.createdAt.slice(0, 10)
    const bucket = days.find(d => d.date === key)
    if (bucket) bucket.value += it.lineTotal
  })

  const byProduct = new Map<string, { title: string; units: number; revenue: number }>()
  items.forEach((it) => {
    const row = byProduct.get(it.productId) ?? { title: it.titleAr, units: 0, revenue: 0 }
    row.units += it.qty
    row.revenue += it.lineTotal
    byProduct.set(it.productId, row)
  })
  const topProducts = Array.from(byProduct.entries())
    .map(([id, v]) => ({ id, ...v }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  const lowStock = db.variants
    .filter(v => db.products.find(p => p.id === v.productId)?.merchantId === merchantId)
    .filter(v => v.stock <= 5)
    .map(v => ({ variant: v, product: db.products.find(p => p.id === v.productId)! }))
    .sort((a, b) => a.variant.stock - b.variant.stock)
    .slice(0, 5)

  const deliveredItems = items.filter(it => it.order.status === 'delivered')
  const available = deliveredItems.filter(it => it.payoutStatus === 'pending').reduce((s, it) => s + it.lineTotal - it.commissionAmount, 0)
  const inEscrow = items.filter(it => it.order.status !== 'delivered').reduce((s, it) => s + it.lineTotal - it.commissionAmount, 0)

  return { sales, ordersCount, units, avg, commission, chart: days, topProducts, lowStock, available, inEscrow }
}

export function platformStats(db: Database) {
  const items = db.orders.filter(o => o.status !== 'cancelled').flatMap(o => o.items)
  const gmv = items.reduce((s, it) => s + it.lineTotal, 0)
  const commission = items.reduce((s, it) => s + it.commissionAmount, 0)
  const ordersCount = db.orders.filter(o => o.status !== 'cancelled').length
  const activeMerchants = db.merchants.filter(m => m.status === 'active').length
  const pending = db.merchants.filter(m => m.status === 'pending')

  const days: Array<{ date: string; value: number }> = []
  for (let i = 13; i >= 0; i--) {
    const key = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)
    days.push({ date: key, value: 0 })
  }
  items.forEach((it) => {
    const order = db.orders.find(o => o.id === it.orderId)!
    const bucket = days.find(d => d.date === order.createdAt.slice(0, 10))
    if (bucket) bucket.value += it.lineTotal
  })

  const perMerchant = db.merchants
    .filter(m => m.status !== 'pending')
    .map(m => {
      const own = items.filter(it => it.merchantId === m.id)
      return {
        merchant: m,
        revenue: own.reduce((s, it) => s + it.lineTotal, 0),
        commission: own.reduce((s, it) => s + it.commissionAmount, 0),
        orders: new Set(own.map(it => it.orderId)).size,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  return { gmv, commission, ordersCount, activeMerchants, pending, chart: days, perMerchant }
}

export function productBySlug(db: Database, slug: string) {
  return db.products.find(p => p.slug === slug) ?? null
}

export function merchantBySlug(db: Database, slug: string) {
  return db.merchants.find(m => m.slug === slug) ?? null
}

export function productVariants(db: Database, productId: string) {
  return db.variants.filter(v => v.productId === productId)
}

export function productReviews(db: Database, productId: string) {
  return db.reviews.filter(r => r.productId === productId)
}

export function merchantProducts(db: Database, merchantId: string) {
  return db.products.filter(p => p.merchantId === merchantId)
}

export function stockOf(db: Database, productId: string) {
  return db.variants.filter(v => v.productId === productId).reduce((s, v) => s + v.stock, 0)
}

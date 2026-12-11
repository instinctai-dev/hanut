import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedDatabase } from './seed'
import type {
  CartLine, Database, Lang, Merchant, MerchantStatus, Order, OrderStatus, Product, ProductStatus, User, Variant,
} from './types'
import { translate } from '../lib/i18n'

const DB_KEY = 'hanut.demo.db.v1'
const LANG_KEY = 'hanut.demo.lang'

function freshDb(): Database {
  return JSON.parse(JSON.stringify(seedDatabase)) as Database
}

function loadDb(): Database {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Database
      if (parsed.version === seedDatabase.version && Array.isArray(parsed.products)) return parsed
    }
  } catch {
    /* ignore corrupt demo state */
  }
  return freshDb()
}

function loadLang(): Lang {
  const raw = localStorage.getItem(LANG_KEY)
  return raw === 'en' ? 'en' : 'ar'
}

export interface ProductDraft {
  id?: string
  merchantId: string
  categoryId: string
  titleAr: string
  titleEn: string
  descAr: string
  descEn: string
  price: number
  compareAt: number | null
  motif: Product['motif']
  tone: number
  status: ProductStatus
  variants: Array<Pick<Variant, 'id' | 'labelAr' | 'labelEn' | 'sku' | 'price' | 'stock'>>
}

export interface PlaceOrderInput {
  customerName: string
  phone: string
  city: string
  address: string
  notes: string
  paymentMethod: Order['paymentMethod']
}

interface Ctx {
  db: Database
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: (key: string, vars?: Record<string, string | number>) => string
  user: User | null
  merchant: Merchant | null
  login: (userId: string) => void
  logout: () => void
  addToCart: (variantId: string, qty?: number) => void
  setQty: (variantId: string, qty: number) => void
  removeLine: (variantId: string) => void
  clearCart: () => void
  placeOrder: (input: PlaceOrderInput) => Order
  setOrderStatus: (orderId: string, status: OrderStatus) => void
  saveProduct: (draft: ProductDraft) => void
  deleteProduct: (id: string) => void
  updateMerchant: (id: string, patch: Partial<Merchant>) => void
  setMerchantStatus: (id: string, status: MerchantStatus) => void
  setCommission: (id: string, rate: number) => void
  requestPayout: (merchantId: string) => void
  markPayoutPaid: (id: string) => void
  applyVendor: (input: { nameAr: string; nameEn: string; phone: string; city: string; about: string }) => void
  resetDemo: () => void
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<Database>(loadDb)
  const [lang, setLangState] = useState<Lang>(loadLang)

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  }, [db])

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const setLang = useCallback((l: Lang) => setLangState(l), [])
  const t = useCallback((key: string, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang])

  const user = useMemo(() => db.users.find(u => u.id === db.sessionUserId) ?? null, [db.users, db.sessionUserId])
  const merchant = useMemo(
    () => (user?.merchantId ? db.merchants.find(m => m.id === user.merchantId) ?? null : null),
    [db.merchants, user],
  )

  const login = useCallback((userId: string) => {
    setDb(d => ({ ...d, sessionUserId: userId }))
  }, [])

  const logout = useCallback(() => setDb(d => ({ ...d, sessionUserId: null })), [])

  const addToCart = useCallback((variantId: string, qty = 1) => {
    setDb(d => {
      const found = d.cart.find(l => l.variantId === variantId)
      const cart: CartLine[] = found
        ? d.cart.map(l => (l.variantId === variantId ? { ...l, qty: l.qty + qty } : l))
        : [...d.cart, { variantId, qty }]
      return { ...d, cart }
    })
  }, [])

  const setQty = useCallback((variantId: string, qty: number) => {
    setDb(d => ({
      ...d,
      cart: qty <= 0 ? d.cart.filter(l => l.variantId !== variantId) : d.cart.map(l => (l.variantId === variantId ? { ...l, qty } : l)),
    }))
  }, [])

  const removeLine = useCallback((variantId: string) => {
    setDb(d => ({ ...d, cart: d.cart.filter(l => l.variantId !== variantId) }))
  }, [])

  const clearCart = useCallback(() => setDb(d => ({ ...d, cart: [] })), [])

  const placeOrder = useCallback((input: PlaceOrderInput) => {
    let created: Order | null = null
    setDb(d => {
      const lines = d.cart
        .map(l => ({ line: l, variant: d.variants.find(v => v.id === l.variantId)! }))
        .filter(x => x.variant)
      const items = lines.map(({ line, variant }, i) => {
        const product = d.products.find(p => p.id === variant.productId)!
        const m = d.merchants.find(x => x.id === product.merchantId)!
        const lineTotal = variant.price * line.qty
        return {
          id: `it-${Date.now()}-${i}`, orderId: '', merchantId: m.id, productId: product.id, variantId: variant.id,
          titleAr: product.titleAr, titleEn: product.titleEn, variantAr: variant.labelAr, variantEn: variant.labelEn,
          unitPrice: variant.price, qty: line.qty, lineTotal,
          commissionRate: m.commissionRate, commissionAmount: Math.round(lineTotal * m.commissionRate) / 100,
          payoutStatus: 'pending' as const,
        }
      })
      const subtotal = items.reduce((s, it) => s + it.lineTotal, 0)
      const shippingTotal = items.reduce((s, it) => {
        const m = d.merchants.find(x => x.id === it.merchantId)!
        return s + (it.lineTotal >= m.freeShippingOver ? 0 : m.shippingFee)
      }, 0)
      const maxNo = d.orders.reduce((max, o) => Math.max(max, Number(o.number.replace('HN-', '')) || 0), 1000)
      const order: Order = {
        id: `o-${Date.now()}`, number: `HN-${maxNo + 1}`, customerName: input.customerName, phone: input.phone,
        city: input.city, address: input.address, notes: input.notes, createdAt: new Date().toISOString(),
        status: 'pending', paymentMethod: input.paymentMethod,
        paymentStatus: input.paymentMethod === 'cod' ? 'pending' : 'paid',
        shippingTotal, subtotal, total: subtotal + shippingTotal,
        items: items.map(it => ({ ...it, orderId: `o-${Date.now()}` })),
      }
      created = order
      const variants = d.variants.map(v => {
        const line = d.cart.find(l => l.variantId === v.id)
        return line ? { ...v, stock: Math.max(0, v.stock - line.qty) } : v
      })
      return { ...d, orders: [order, ...d.orders], variants, cart: [] }
    })
    if (!created) throw new Error('order failed')
    return created
  }, [])

  const setOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setDb(d => ({ ...d, orders: d.orders.map(o => (o.id === orderId ? { ...o, status } : o)) }))
  }, [])

  const saveProduct = useCallback((draft: ProductDraft) => {
    setDb(d => {
      const existing = draft.id ? d.products.find(p => p.id === draft.id) : null
      const id = existing?.id ?? `p-${Date.now()}`
      const product: Product = {
        id, merchantId: draft.merchantId, categoryId: draft.categoryId,
        slug: existing?.slug ?? `p-${Date.now()}`,
        titleAr: draft.titleAr, titleEn: draft.titleEn, descAr: draft.descAr, descEn: draft.descEn,
        price: draft.price, compareAt: draft.compareAt, status: draft.status,
        motif: draft.motif, tone: draft.tone,
        rating: existing?.rating ?? 0, ratingCount: existing?.ratingCount ?? 0,
        createdAt: existing?.createdAt ?? new Date().toISOString().slice(0, 10),
      }
      const variants: Variant[] = draft.variants.map((v, i) => ({
        ...v, id: v.id || `v-${Date.now()}-${i}`, productId: id, price: v.price || draft.price,
      }))
      return {
        ...d,
        products: existing ? d.products.map(p => (p.id === id ? product : p)) : [product, ...d.products],
        variants: [...d.variants.filter(v => v.productId !== id), ...variants],
      }
    })
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setDb(d => ({
      ...d,
      products: d.products.filter(p => p.id !== id),
      variants: d.variants.filter(v => v.productId !== id),
      cart: d.cart.filter(l => !d.variants.find(v => v.id === l.variantId && v.productId === id)),
    }))
  }, [])

  const updateMerchant = useCallback((id: string, patch: Partial<Merchant>) => {
    setDb(d => ({ ...d, merchants: d.merchants.map(m => (m.id === id ? { ...m, ...patch } : m)) }))
  }, [])

  const setMerchantStatus = useCallback((id: string, status: MerchantStatus) => {
    setDb(d => ({ ...d, merchants: d.merchants.map(m => (m.id === id ? { ...m, status } : m)) }))
  }, [])

  const setCommission = useCallback((id: string, rate: number) => {
    setDb(d => ({ ...d, merchants: d.merchants.map(m => (m.id === id ? { ...m, commissionRate: rate } : m)) }))
  }, [])

  const requestPayout = useCallback((merchantId: string) => {
    setDb(d => {
      const merchant = d.merchants.find(m => m.id === merchantId)!
      const eligible = d.orders
        .filter(o => o.status === 'delivered')
        .flatMap(o => o.items.filter(it => it.merchantId === merchantId && it.payoutStatus === 'pending'))
      if (!eligible.length) return d
      const gross = eligible.reduce((s, it) => s + it.lineTotal, 0)
      const commission = eligible.reduce((s, it) => s + it.commissionAmount, 0)
      const payout = {
        id: `po-${Date.now()}`, merchantId,
        periodAr: 'فترة حالية', periodEn: 'Current period',
        gross: Math.round(gross), commission: Math.round(commission), net: Math.round(gross - commission),
        status: 'processing' as const, requestedAt: new Date().toISOString(), paidAt: null,
      }
      const eligibleIds = new Set(eligible.map(it => it.id))
      return {
        ...d,
        payouts: [payout, ...d.payouts],
        orders: d.orders.map(o => ({
          ...o,
          items: o.items.map(it => (eligibleIds.has(it.id) ? { ...it, payoutStatus: 'paid' as const } : it)),
        })),
      }
    })
  }, [])

  const markPayoutPaid = useCallback((id: string) => {
    setDb(d => ({
      ...d,
      payouts: d.payouts.map(p => (p.id === id ? { ...p, status: 'paid', paidAt: new Date().toISOString() } : p)),
    }))
  }, [])

  const applyVendor = useCallback((input: { nameAr: string; nameEn: string; phone: string; city: string; about: string }) => {
    setDb(d => {
      const id = `m-${Date.now()}`
      const m: Merchant = {
        id, ownerId: `u-${Date.now()}`, slug: `shop-${d.merchants.length + 1}`,
        nameAr: input.nameAr, nameEn: input.nameEn || input.nameAr,
        taglineAr: 'دكان جديد على حانوت', taglineEn: 'A new shop on Hanut',
        aboutAr: input.about, aboutEn: input.about,
        cityAr: input.city, cityEn: input.city, letter: input.nameAr.slice(0, 1) || 'ح', tone: 2,
        status: 'pending', commissionRate: 12, rating: 0, ratingCount: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
        shippingFee: 50, freeShippingOver: 1000, shippingDays: '٢–٤ أيام عمل', returnsDays: 14,
      }
      return { ...d, merchants: [m, ...d.merchants] }
    })
  }, [])

  const resetDemo = useCallback(() => {
    localStorage.removeItem(DB_KEY)
    setDb(freshDb())
  }, [])

  const value: Ctx = {
    db, lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang, t, user, merchant,
    login, logout, addToCart, setQty, removeLine, clearCart, placeOrder, setOrderStatus,
    saveProduct, deleteProduct, updateMerchant, setMerchantStatus, setCommission,
    requestPayout, markPayoutPaid, applyVendor, resetDemo,
  }

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

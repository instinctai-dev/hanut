export type Lang = 'ar' | 'en'
export type Role = 'shopper' | 'merchant' | 'admin'

export type Motif =
  | 'bowl' | 'vase' | 'plate' | 'textile' | 'rug' | 'cushion' | 'abaya' | 'scarf'
  | 'bottle' | 'incense' | 'dates' | 'jar' | 'headphone' | 'speaker' | 'charger' | 'cable' | 'copper'

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
export type MerchantStatus = 'active' | 'pending' | 'suspended'
export type ProductStatus = 'active' | 'draft'
export type PayoutStatus = 'processing' | 'paid'

export interface User {
  id: string
  nameAr: string
  nameEn: string
  phone: string
  role: Role
  merchantId?: string
}

export interface Merchant {
  id: string
  ownerId: string
  slug: string
  nameAr: string
  nameEn: string
  taglineAr: string
  taglineEn: string
  aboutAr: string
  aboutEn: string
  cityAr: string
  cityEn: string
  letter: string
  tone: number
  status: MerchantStatus
  commissionRate: number
  rating: number
  ratingCount: number
  joinedAt: string
  shippingFee: number
  freeShippingOver: number
  shippingDays: string
  returnsDays: number
}

export interface Category {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  motif: Motif
}

export interface Product {
  id: string
  merchantId: string
  categoryId: string
  slug: string
  titleAr: string
  titleEn: string
  descAr: string
  descEn: string
  price: number
  compareAt: number | null
  status: ProductStatus
  motif: Motif
  tone: number
  rating: number
  ratingCount: number
  createdAt: string
}

export interface Variant {
  id: string
  productId: string
  labelAr: string
  labelEn: string
  sku: string
  price: number
  stock: number
}

export interface OrderItem {
  id: string
  orderId: string
  merchantId: string
  productId: string
  variantId: string
  titleAr: string
  titleEn: string
  variantAr: string
  variantEn: string
  unitPrice: number
  qty: number
  lineTotal: number
  commissionRate: number
  commissionAmount: number
  payoutStatus: 'pending' | 'paid'
}

export interface Order {
  id: string
  number: string
  customerName: string
  phone: string
  city: string
  address: string
  notes: string
  createdAt: string
  status: OrderStatus
  paymentMethod: 'card' | 'wallet' | 'cod'
  paymentStatus: 'paid' | 'pending'
  shippingTotal: number
  subtotal: number
  total: number
  items: OrderItem[]
}

export interface Payout {
  id: string
  merchantId: string
  periodAr: string
  periodEn: string
  gross: number
  commission: number
  net: number
  status: PayoutStatus
  requestedAt: string
  paidAt: string | null
}

export interface Review {
  id: string
  productId: string
  merchantId: string
  author: string
  rating: number
  bodyAr: string
  bodyEn: string
  createdAt: string
}

export interface CartLine {
  variantId: string
  qty: number
}

export interface Database {
  version: number
  users: User[]
  merchants: Merchant[]
  categories: Category[]
  products: Product[]
  variants: Variant[]
  orders: Order[]
  payouts: Payout[]
  reviews: Review[]
  cart: CartLine[]
  sessionUserId: string | null
}

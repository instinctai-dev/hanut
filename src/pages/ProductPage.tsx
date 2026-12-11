import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../data/store'
import { money } from '../lib/format'
import { productBySlug, productReviews, productVariants } from '../data/select'
import { Art } from '../components/art'
import { Icon, Star } from '../components/icons'
import { ProductCard } from '../components/ProductCard'
import { Empty, Rating } from '../components/ui'

export default function ProductPage() {
  const { slug = '' } = useParams()
  const { db, lang, t, addToCart } = useApp()
  const nav = useNavigate()
  const product = productBySlug(db, slug)
  const variants = product ? productVariants(db, product.id) : []
  const [variantId, setVariantId] = useState(variants.find(v => v.stock > 0)?.id ?? variants[0]?.id ?? '')
  const [qty, setQty] = useState(1)

  if (!product) {
    return <div className="container section"><Empty title={lang === 'ar' ? 'المنتج مش موجود' : 'Product not found'} action={<Link className="btn btn--primary mt-8" to="/shop">{t('cta.browse')}</Link>} /></div>
  }
  const merchant = db.merchants.find(m => m.id === product.merchantId)!
  const variant = variants.find(v => v.id === variantId) ?? variants[0]
  const reviews = productReviews(db, product.id)
  const related = db.products.filter(p => p.merchantId === merchant.id && p.id !== product.id && p.status === 'active').slice(0, 4)
  const price = variant?.price ?? product.price

  const buy = () => {
    addToCart(variant.id, qty)
    nav('/cart')
  }

  return (
    <div className="container" style={{ paddingBlock: 28 }}>
      <div className="row tiny muted mb-16" style={{ gap: 6 }}>
        <Link to="/shop">{t('browse.title')}</Link><span>/</span>
        <Link to={`/vendor/${merchant.slug}`}>{lang === 'ar' ? merchant.nameAr : merchant.nameEn}</Link><span>/</span>
        <span>{lang === 'ar' ? product.titleAr : product.titleEn}</span>
      </div>

      <div className="pdp">
        <div>
          <div className="pdp__art"><Art motif={product.motif} tone={product.tone} /></div>
          <div className="grid grid-4 mt-16" style={{ gap: 10 }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="card card--flush" style={{ opacity: i === 0 ? 1 : .55 }}>
                <Art motif={product.motif} tone={(product.tone + i) % 6} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Link to={`/vendor/${merchant.slug}`} className="row" style={{ gap: 10 }}>
            <span className="avatar avatar--lg">{merchant.letter}</span>
            <span>
              <span className="tiny muted" style={{ display: 'block' }}>{t('product.soldBy')}</span>
              <span style={{ fontWeight: 600 }}>{lang === 'ar' ? merchant.nameAr : merchant.nameEn}</span>
            </span>
          </Link>

          <h1 className="pdp__title">{lang === 'ar' ? product.titleAr : product.titleEn}</h1>
          <div className="row" style={{ gap: 14 }}>
            <Rating value={product.rating} count={product.ratingCount} />
            <span className="tiny muted">{reviews.length} {lang === 'ar' ? 'تقييم مكتوب' : 'written reviews'}</span>
          </div>

          <div className="pdp__price">
            <span className="price">{money(price, lang)}</span>
            {product.compareAt && <span className="price--old num">{money(product.compareAt, lang)}</span>}
            {variant && <span className="badge badge--pine">{variant.stock > 5 ? t('product.inStock') : t('product.lowStock', { n: variant.stock })}</span>}
          </div>

          <div className="field mb-16">
            <span className="label">{t('product.variant')}</span>
            <div className="variant-list">
              {variants.map(v => (
                <button key={v.id} className={`variant ${v.id === variantId ? 'on' : ''}`} onClick={() => setVariantId(v.id)} disabled={v.stock === 0}>
                  {lang === 'ar' ? v.labelAr : v.labelEn}
                  <small>{v.stock === 0 ? t('product.outOfStock') : `${v.stock} ${lang === 'ar' ? 'متوفر' : 'in stock'}`}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="row" style={{ gap: 12 }}>
            <div className="qty">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="minus">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(q => Math.min(variant?.stock ?? 1, q + 1))} aria-label="plus">+</button>
            </div>
            <button className="btn btn--primary grow" disabled={!variant || variant.stock === 0} onClick={() => addToCart(variant.id, qty)}>
              <Icon name="cart" size={16} />{t('cta.addToCart')}
            </button>
            <button className="btn btn--accent" disabled={!variant || variant.stock === 0} onClick={buy}>{t('cta.buyNow')}</button>
          </div>

          <div className="pdp__facts">
            <div className="fact"><Icon name="truck" size={16} />{t('product.shipping', { days: merchant.shippingDays })} · {money(merchant.shippingFee, lang)} · {t('dash.freeOver')} {money(merchant.freeShippingOver, lang)}</div>
            <div className="fact"><Icon name="shield" size={16} />{t('product.returns', { n: merchant.returnsDays })}</div>
            <div className="fact"><Icon name="pin" size={16} />{lang === 'ar' ? `بيتشحن من ${merchant.cityAr}` : `Ships from ${merchant.cityEn}`}</div>
            <div className="fact"><Icon name="card" size={16} />{lang === 'ar' ? 'دفع تجريبي في هذه النسخة' : 'Demo payment in this build'}</div>
          </div>

          <div className="mt-24">
            <h3 className="h3 mb-8">{t('product.about')}</h3>
            <p className="small muted" style={{ lineHeight: 1.8 }}>{lang === 'ar' ? product.descAr : product.descEn}</p>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">{t('product.reviews')}</span>
            <h2>{lang === 'ar' ? 'آراء الناس اللي اشترت' : 'What buyers said'}</h2>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Star size={16} /><strong className="num">{product.rating.toFixed(1)}</strong><span className="muted small">/ 5</span>
          </div>
        </div>
        <div className="grid grid-2">
          {reviews.map(r => (
            <div className="card card--pad" key={r.id}>
              <div className="row row--between mb-8">
                <div className="row" style={{ gap: 8 }}>
                  <span className="avatar">{r.author.slice(0, 1)}</span>
                  <span className="small" style={{ fontWeight: 600 }}>{r.author}</span>
                </div>
                <span className="rating">{[...Array(5)].map((_, i) => <Star key={i} size={12} filled={i < r.rating} />)}</span>
              </div>
              <p className="small muted">{lang === 'ar' ? r.bodyAr : r.bodyEn}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section style={{ paddingBottom: 56 }}>
          <div className="section-head">
            <div><span className="eyebrow">{t('product.related')}</span><h2>{lang === 'ar' ? 'من نفس الدكان' : 'More from this shop'}</h2></div>
            <Link to={`/vendor/${merchant.slug}`} className="btn btn--ghost btn--sm">{t('cta.viewStore')}</Link>
          </div>
          <div className="grid grid-4">{related.map(p => <ProductCard key={p.id} productId={p.id} />)}</div>
        </section>
      )}
    </div>
  )
}

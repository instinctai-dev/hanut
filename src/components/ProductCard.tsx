import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { money } from '../lib/format'
import { productVariants, stockOf } from '../data/select'
import { Art } from './art'
import { Icon } from './icons'
import { Rating } from './ui'

export function ProductCard({ productId }: { productId: string }) {
  const { db, lang, t, addToCart } = useApp()
  const product = db.products.find(p => p.id === productId)
  if (!product) return null
  const merchant = db.merchants.find(m => m.id === product.merchantId)!
  const variants = productVariants(db, product.id)
  const stock = stockOf(db, product.id)
  const first = variants.find(v => v.stock > 0) ?? variants[0]
  const sale = product.compareAt && product.compareAt > product.price

  return (
    <article className="pcard">
      <Link to={`/product/${product.slug}`} aria-label={product.titleAr}>
        <Art motif={product.motif} tone={product.tone}
          tag={lang === 'ar' ? merchant.nameAr : merchant.nameEn}
          sale={sale ? (lang === 'ar' ? `وفّر ${Math.round(((product.compareAt! - product.price) / product.compareAt!) * 100)}%` : `-${Math.round(((product.compareAt! - product.price) / product.compareAt!) * 100)}%`) : undefined} />
      </Link>
      <div className="pcard__body">
        <Link to={`/vendor/${merchant.slug}`} className="pcard__vendor">
          <span className="avatar">{merchant.letter}</span>
          {lang === 'ar' ? merchant.nameAr : merchant.nameEn}
        </Link>
        <Link to={`/product/${product.slug}`} className="pcard__title">{lang === 'ar' ? product.titleAr : product.titleEn}</Link>
        <div className="pcard__foot">
          <div>
            <div className="price">{money(product.price, lang)}</div>
            {sale && <div className="price--old num">{money(product.compareAt!, lang)}</div>}
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Rating value={product.rating} />
            {stock === 0
              ? <span className="badge badge--muted">{t('product.outOfStock')}</span>
              : (
                <button className="icon-btn" style={{ width: 32, height: 32, borderRadius: 8 }}
                  title={t('cta.addToCart')} disabled={!first}
                  onClick={() => first && addToCart(first.id)}>
                  <Icon name="plus" size={15} />
                </button>
              )}
          </div>
        </div>
      </div>
    </article>
  )
}

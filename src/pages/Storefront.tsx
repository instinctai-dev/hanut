import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../data/store'
import { merchantBySlug } from '../data/select'
import { money } from '../lib/format'
import { CoverBand } from '../components/art'
import { Icon, Star } from '../components/icons'
import { ProductCard } from '../components/ProductCard'
import { Empty } from '../components/ui'

export default function Storefront() {
  const { slug = '' } = useParams()
  const { db, lang, t } = useApp()
  const merchant = merchantBySlug(db, slug)
  const [tab, setTab] = useState<'products' | 'about' | 'policies'>('products')

  if (!merchant) {
    return <div className="container section"><Empty title={lang === 'ar' ? 'الدكان مش موجود' : 'Shop not found'} action={<Link className="btn btn--primary mt-8" to="/vendors">{t('nav.vendors')}</Link>} /></div>
  }
  const products = db.products.filter(p => p.merchantId === merchant.id && p.status === 'active')
  const categories = Array.from(new Set(products.map(p => p.categoryId)))

  return (
    <div className="container" style={{ paddingBlock: 28 }}>
      <div className="shop-hero">
        <div className="shop-hero__band"><CoverBand tone={merchant.tone} /></div>
        <div className="shop-hero__body">
          <span className="avatar avatar--xl shop-hero__avatar" style={{ background: '#fff', borderColor: 'var(--line)' }}>{merchant.letter}</span>
          <div className="shop-hero__id">
            <h1>{lang === 'ar' ? merchant.nameAr : merchant.nameEn}</h1>
            <p className="muted small">{lang === 'ar' ? merchant.taglineAr : merchant.taglineEn}</p>
            <div className="row tiny muted" style={{ gap: 10, marginTop: 6 }}>
              <span className="badge badge--pine">{t('status.active')}</span>
              <span>{lang === 'ar' ? merchant.cityAr : merchant.cityEn}</span>
              <span>·</span>
              <span>{lang === 'ar' ? `انضم ${merchant.joinedAt.slice(0, 4)}` : `Joined ${merchant.joinedAt.slice(0, 4)}`}</span>
            </div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <span className="chip"><Star size={12} />{merchant.rating.toFixed(1)} · {merchant.ratingCount}</span>
            <Link to="/shop" className="btn btn--ghost btn--sm">{t('cta.browse')}</Link>
          </div>
        </div>
        <div className="shop-stats">
          <div>{t('dash.products')}<strong className="num">{products.length}</strong></div>
          <div>{t('dash.shippingFee')}<strong className="num">{money(merchant.shippingFee, lang)}</strong></div>
          <div>{t('dash.freeOver')}<strong className="num">{money(merchant.freeShippingOver, lang)}</strong></div>
          <div>{lang === 'ar' ? 'مدة الشحن' : 'Lead time'}<strong>{merchant.shippingDays}</strong></div>
          <div>{lang === 'ar' ? 'الإرجاع' : 'Returns'}<strong className="num">{merchant.returnsDays} {lang === 'ar' ? 'يوم' : 'days'}</strong></div>
        </div>
      </div>

      <div className="tabs mt-24">
        <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>{t('dash.products')}</button>
        <button className={tab === 'about' ? 'on' : ''} onClick={() => setTab('about')}>{lang === 'ar' ? 'عن الدكان' : 'About'}</button>
        <button className={tab === 'policies' ? 'on' : ''} onClick={() => setTab('policies')}>{lang === 'ar' ? 'الشحن والإرجاع' : 'Shipping & returns'}</button>
      </div>

      {tab === 'products' && (
        <>
          <div className="row row--between mb-16">
            <span className="mono-label">{categories.length} {lang === 'ar' ? 'أقسام' : 'categories'}</span>
            <span className="tiny muted">{t('browse.results', { n: products.length })}</span>
          </div>
          {products.length ? (
            <div className="grid grid-4">{products.map(p => <ProductCard key={p.id} productId={p.id} />)}</div>
          ) : <div className="card"><Empty title={lang === 'ar' ? 'الدكان لسه مفيش فيه منتجات' : 'No products yet'} /></div>}
        </>
      )}

      {tab === 'about' && (
        <div className="grid grid-2">
          <div className="card card--pad">
            <span className="eyebrow">{lang === 'ar' ? 'حكاية الدكان' : 'The shop'}</span>
            <p className="lead mt-16">{lang === 'ar' ? merchant.aboutAr : merchant.aboutEn}</p>
          </div>
          <div className="card card--pad">
            <span className="eyebrow">{lang === 'ar' ? 'بيانات الدكان' : 'Shop details'}</span>
            <div className="stack mt-16">
              <div className="row row--between small"><span className="muted">{lang === 'ar' ? 'المدينة' : 'City'}</span><span>{lang === 'ar' ? merchant.cityAr : merchant.cityEn}</span></div>
              <div className="row row--between small"><span className="muted">{lang === 'ar' ? 'سنة الانضمام' : 'Joined'}</span><span className="num">{merchant.joinedAt}</span></div>
              <div className="row row--between small"><span className="muted">{lang === 'ar' ? 'التقييم' : 'Rating'}</span><span className="num">{merchant.rating.toFixed(1)} / 5</span></div>
              <div className="row row--between small"><span className="muted">{lang === 'ar' ? 'عدد المنتجات' : 'Products'}</span><span className="num">{products.length}</span></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'policies' && (
        <div className="grid grid-2">
          <div className="card card--pad">
            <h3 className="h3">{lang === 'ar' ? 'الشحن' : 'Shipping'}</h3>
            <p className="small muted mt-8">{lang === 'ar'
              ? `بيتشحن من ${merchant.cityAr} خلال ${merchant.shippingDays}. الشحن ${merchant.shippingFee} ج.م، ومجاني للطلبات فوق ${merchant.freeShippingOver} ج.م من نفس الدكان.`
              : `Ships from ${merchant.cityEn} in ${merchant.shippingDays}. Shipping is EGP ${merchant.shippingFee}, free over EGP ${merchant.freeShippingOver} from this shop.`}</p>
          </div>
          <div className="card card--pad">
            <h3 className="h3">{lang === 'ar' ? 'الإرجاع' : 'Returns'}</h3>
            <p className="small muted mt-8">{lang === 'ar'
              ? `الإرجاع متاح خلال ${merchant.returnsDays} يوم من الاستلام لو المنتج بحالته. التاجر بيرد على أي استفسار من صفحة الطلب.`
              : `Returns within ${merchant.returnsDays} days of delivery if the item is unused. The merchant answers questions from the order page.`}</p>
          </div>
        </div>
      )}
    </div>
  )
}

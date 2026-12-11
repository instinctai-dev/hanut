import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { money } from '../lib/format'
import { Art } from '../components/art'
import { Icon, Star } from '../components/icons'
import { ProductCard } from '../components/ProductCard'

export default function Home() {
  const { db, lang, t } = useApp()
  const products = db.products.filter(p => p.status === 'active')
  const merchants = db.merchants.filter(m => m.status === 'active')
  const featured = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4)
  const newest = [...products].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 4)
  const totalStock = db.variants.reduce((s, v) => s + v.stock, 0)

  const receiptLines = [
    { p: products[0], v: db.variants.find(v => v.productId === products[0].id)! },
    { p: products[6], v: db.variants.find(v => v.productId === products[6].id)! },
    { p: products[16], v: db.variants.find(v => v.productId === products[16].id)! },
  ]

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <span className="eyebrow">{lang === 'ar' ? 'منصة متاجر متعددة البائعين' : 'A multi-vendor marketplace'}</span>
            <h1 className="display hero__title">
              {lang === 'ar' ? <>كل الدكاكين<br />في <em>سوق واحد</em></> : <>Every shop,<br />under <em>one roof</em></>}
            </h1>
            <p className="lead" style={{ maxWidth: 460 }}>
              {lang === 'ar'
                ? 'حانوت بيجمع تجار مصريين مستقلين: كل واحد له دكانه ولوحة تحكمه، وانت بتتفرج وتشتري من الكل في طلب واحد — وكل تاجر بيشحن حاجته لوحده.'
                : 'Hanut brings independent Egyptian merchants together. Each one gets a shop and a dashboard; you browse and buy across all of them in one order, and each merchant ships their own parcel.'}
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--primary btn--lg">{t('cta.browse')}<Icon name="arrow" size={16} /></Link>
              <Link to="/sell" className="btn btn--ghost btn--lg">{t('nav.sell')}</Link>
            </div>
            <div className="hero__stats">
              <div className="hero__stat"><strong className="num">{merchants.length}</strong><span>{lang === 'ar' ? 'دكان نشط' : 'active shops'}</span></div>
              <div className="hero__stat"><strong className="num">{products.length}</strong><span>{lang === 'ar' ? 'منتج معروض' : 'products listed'}</span></div>
              <div className="hero__stat"><strong className="num">{totalStock}</strong><span>{lang === 'ar' ? 'قطعة متوفرة' : 'units in stock'}</span></div>
              <div className="hero__stat"><strong className="num">8%+</strong><span>{lang === 'ar' ? 'عمولة المنصة' : 'platform commission'}</span></div>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <div className="ticket receipt">
              <div className="receipt__head">
                <div className="receipt__merchant">
                  <span className="avatar avatar--lg">{db.merchants[0].letter}</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{lang === 'ar' ? 'طلب واحد، ٣ دكاكين' : 'One order, three shops'}</div>
                    <div className="tiny muted">HN-1042 · {lang === 'ar' ? 'اتقسم تلقائيًا' : 'split automatically'}</div>
                  </div>
                </div>
                <span className="badge badge--pine">{lang === 'ar' ? 'تم الدفع' : 'Paid'}</span>
              </div>
              <div className="receipt__lines">
                {receiptLines.map(({ p, v }, i) => (
                  <div className="ticket-line" key={i}>
                    <span>{lang === 'ar' ? p.titleAr : p.titleEn}</span>
                    <span className="leader" />
                    <span className="num">{money(v.price, lang)}</span>
                  </div>
                ))}
                <div className="ticket-line"><span className="muted small">{lang === 'ar' ? 'الشحن (٣ شحنات)' : 'Shipping (3 parcels)'}</span><span className="leader" /><span className="num">{money(120, lang)}</span></div>
              </div>
              <div className="receipt__foot">
                <div className="receipt__total">
                  <span className="small muted">{t('cart.total')}</span>
                  <strong className="num">{money(receiptLines.reduce((s, x) => s + x.v.price, 0) + 120, lang)}</strong>
                </div>
              </div>
              <span className="receipt__stamp">{lang === 'ar' ? 'تم الشحن' : 'Shipped'}</span>
            </div>
            <div className="card card--tight" style={{ marginTop: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
              <span className="empty__ico" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name="wallet" size={18} /></span>
              <div>
                <div className="small" style={{ fontWeight: 600 }}>{lang === 'ar' ? 'عمولة بتتحسب لوحدها' : 'Commission, handled for you'}</div>
                <div className="tiny muted">{lang === 'ar' ? 'بتتخصم من كل طلب وبتتحول للتاجر كل أسبوعين.' : 'Deducted per order, paid to each merchant every two weeks.'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container section--tight">
        <div className="cats">
          {db.categories.map(c => (
            <Link key={c.id} to={`/shop?cat=${c.slug}`} className="cat-chip">
              <span className="cat-chip__ico"><Icon name={c.slug === 'ceramics' ? 'box' : c.slug === 'textiles' ? 'grid' : c.slug === 'fashion' ? 'bag' : c.slug === 'fragrance' ? 'spark' : c.slug === 'food' ? 'store' : 'headphone'} size={14} /></span>
              {lang === 'ar' ? c.nameAr : c.nameEn}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">01 / {lang === 'ar' ? 'مختار النهارده' : 'Picked today'}</span>
            <h2>{lang === 'ar' ? 'حاجات بتستاهل تتشحن' : 'Worth the shipping'}</h2>
          </div>
          <Link to="/shop" className="btn btn--ghost btn--sm">{t('cta.viewAll')}<Icon name="arrow" size={14} /></Link>
        </div>
        <div className="grid grid-4">
          {featured.map(p => <ProductCard key={p.id} productId={p.id} />)}
        </div>
      </section>

      <section className="container section--tight">
        <div className="section-head">
          <div>
            <span className="eyebrow">02 / {lang === 'ar' ? 'الدكاكين' : 'The shops'}</span>
            <h2>{lang === 'ar' ? 'ناس بتشتغل بإيديها' : 'People who make things'}</h2>
          </div>
          <Link to="/vendors" className="btn btn--ghost btn--sm">{t('cta.viewAll')}<Icon name="arrow" size={14} /></Link>
        </div>
        <div className="vstrip">
          {merchants.slice(0, 3).map(m => (
            <Link to={`/vendor/${m.slug}`} key={m.id} className="card vcard">
              <span className="avatar avatar--lg">{m.letter}</span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="vcard__name">{lang === 'ar' ? m.nameAr : m.nameEn}</div>
                <div className="vcard__tag">{lang === 'ar' ? m.taglineAr : m.taglineEn}</div>
                <div className="row tiny muted" style={{ gap: 10, marginTop: 4 }}>
                  <span className="rating"><Star size={11} />{m.rating.toFixed(1)}</span>
                  <span>{db.products.filter(p => p.merchantId === m.id).length} {lang === 'ar' ? 'منتج' : 'products'}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="grid grid-2" style={{ gap: 0 }}>
            <div style={{ padding: 32 }}>
              <span className="eyebrow">{lang === 'ar' ? 'للمتسوقين' : 'For shoppers'}</span>
              <h2 className="h2 mt-8">{lang === 'ar' ? 'اطلب من كذا دكان مرة واحدة' : 'Order from several shops at once'}</h2>
              <ul className="stack mt-16">
                {[
                  lang === 'ar' ? 'فلتر بالسعر أو القسم أو الدكان، وشوف المتوفر بس.' : 'Filter by price, category or shop, and see what is actually in stock.',
                  lang === 'ar' ? 'السلة بتتقسم على الدكاكين، وكل شحنة ليها سعر شحن لوحدها.' : 'The cart splits by shop, and each parcel carries its own shipping.',
                  lang === 'ar' ? 'تابع حالة كل شحنة من صفحة الطلب.' : 'Track each parcel from the order page.',
                ].map((x, i) => (
                  <li key={i} className="row" style={{ alignItems: 'flex-start' }}>
                    <span className="badge badge--saffron">{i + 1}</span><span className="small">{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ padding: 32, background: 'var(--pine)', color: '#e4f0ea' }}>
              <span className="eyebrow" style={{ color: '#f2c37a' }}>{lang === 'ar' ? 'للتجار' : 'For merchants'}</span>
              <h2 className="h2 mt-8" style={{ color: '#fff' }}>{lang === 'ar' ? 'دكانك، بلوحة تحكم كاملة' : 'Your shop, with a full hub'}</h2>
              <ul className="stack mt-16">
                {[
                  lang === 'ar' ? 'منتجات باختيارات ومخزون، تتعدل في ثواني.' : 'Products with variants and stock, edited in seconds.',
                  lang === 'ar' ? 'طلبات بتوصل بحالة واضحة، وتحدّثها بضغطة.' : 'Orders arrive with a clear status you move in one click.',
                  lang === 'ar' ? 'مستحقاتك وعمولة المنصة ظاهرة قبل التحويل.' : 'Your balance and the platform commission, clear before payout.',
                ].map((x, i) => (
                  <li key={i} className="row" style={{ alignItems: 'flex-start' }}>
                    <span className="badge badge--saffron">{i + 1}</span><span className="small" style={{ color: '#d5e6de' }}>{x}</span>
                  </li>
                ))}
              </ul>
              <Link to="/sell" className="btn btn--accent mt-24">{t('nav.sell')}<Icon name="arrow" size={15} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container section--tight" style={{ paddingBottom: 64 }}>
        <div className="section-head">
          <div>
            <span className="eyebrow">03 / {lang === 'ar' ? 'وصل حديثًا' : 'Just landed'}</span>
            <h2>{lang === 'ar' ? 'أحدث ما نزل السوق' : 'New in the market'}</h2>
          </div>
        </div>
        <div className="grid grid-4">
          {newest.map(p => <ProductCard key={p.id} productId={p.id} />)}
        </div>
      </section>
    </>
  )
}

import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { cartTotals } from '../data/select'
import { money } from '../lib/format'
import { Art } from '../components/art'
import { Icon } from '../components/icons'
import { Empty } from '../components/ui'

export default function Cart() {
  const { db, lang, t, setQty, removeLine } = useApp()
  const { groups, subtotal, shipping, total, count } = cartTotals(db)

  if (!count) {
    return (
      <div className="container section">
        <div className="card"><Empty icon="cart" title={t('cart.empty')} hint={t('cart.emptyHint')}
          action={<Link to="/shop" className="btn btn--primary mt-8">{t('cta.browse')}<Icon name="arrow" size={15} /></Link>} /></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ paddingBlock: 32 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('nav.cart')}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>{t('cart.title')}</h1>
          <p>{t('checkout.splitNote', { n: groups.length })}</p>
        </div>
      </div>

      <div className="cart-layout">
        <div>
          {groups.map(g => (
            <div className="card card--pad cart-group" key={g.merchant.id}>
              <div className="row row--between" style={{ paddingBottom: 6 }}>
                <Link to={`/vendor/${g.merchant.slug}`} className="row" style={{ gap: 10 }}>
                  <span className="avatar">{g.merchant.letter}</span>
                  <span>
                    <span className="tiny muted" style={{ display: 'block' }}>{t('cart.vendorGroup')}</span>
                    <span style={{ fontWeight: 600 }}>{lang === 'ar' ? g.merchant.nameAr : g.merchant.nameEn}</span>
                  </span>
                </Link>
                <span className="badge badge--muted">{g.freeShipping ? t('cart.free') : money(g.shipping, lang)} {lang === 'ar' ? 'شحن' : 'shipping'}</span>
              </div>
              {g.lines.map(l => (
                <div className="cart-line" key={l.variant.id}>
                  <Link to={`/product/${l.product.slug}`} className="cart-line__art"><Art motif={l.product.motif} tone={l.product.tone} /></Link>
                  <div>
                    <Link to={`/product/${l.product.slug}`} style={{ fontWeight: 600 }}>{lang === 'ar' ? l.product.titleAr : l.product.titleEn}</Link>
                    <div className="tiny muted">{lang === 'ar' ? l.variant.labelAr : l.variant.labelEn} · {l.variant.sku}</div>
                    <div className="row mt-8" style={{ gap: 10 }}>
                      <div className="qty">
                        <button onClick={() => setQty(l.variant.id, l.qty - 1)}>−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.variant.id, Math.min(l.variant.stock, l.qty + 1))}>+</button>
                      </div>
                      <button className="btn btn--quiet btn--sm" onClick={() => removeLine(l.variant.id)}>{t('cart.remove')}</button>
                    </div>
                  </div>
                  <div className="num" style={{ fontWeight: 600 }}>{money(l.lineTotal, lang)}</div>
                </div>
              ))}
              <div className="row row--between small muted" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 10 }}>
                <span>{t('cart.subtotal')}</span><span className="num">{money(g.subtotal, lang)}</span>
              </div>
            </div>
          ))}
          <Link to="/shop" className="btn btn--ghost mt-16"><Icon name="arrowLeft" size={15} />{t('cta.continue')}</Link>
        </div>

        <aside className="card card--pad summary">
          <h3 className="h3 mb-16">{t('checkout.summary')}</h3>
          <div className="summary__row"><span className="muted">{t('cart.subtotal')}</span><span className="num">{money(subtotal, lang)}</span></div>
          {groups.map(g => (
            <div className="summary__row" key={g.merchant.id}>
              <span className="muted small">{t('cart.shipping')} · {lang === 'ar' ? g.merchant.nameAr : g.merchant.nameEn}</span>
              <span className="num small">{g.freeShipping ? t('cart.free') : money(g.shipping, lang)}</span>
            </div>
          ))}
          <div className="summary__total">
            <span>{t('cart.total')}</span><strong className="num">{money(total, lang)}</strong>
          </div>
          <Link to="/checkout" className="btn btn--primary btn--block mt-16">{t('cta.checkout')}<Icon name="arrow" size={15} /></Link>
          <p className="tiny muted mt-8 text-center">{lang === 'ar' ? 'الدفع في وضع تجريبي — مفيش أي مبلغ بيتخصم.' : 'Payment runs in demo mode — nothing is charged.'}</p>
        </aside>
      </div>
    </div>
  )
}

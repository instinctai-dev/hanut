import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../data/store'
import { fullDate, money } from '../lib/format'
import { Icon } from '../components/icons'
import { Empty, StatusBadge } from '../components/ui'

export default function OrderConfirmed() {
  const { id = '' } = useParams()
  const { db, lang, t } = useApp()
  const order = db.orders.find(o => o.id === id) ?? db.orders[0]
  if (!order) return <div className="container section"><Empty title="—" /></div>
  const groups = Array.from(new Set(order.items.map(i => i.merchantId))).map(mid => ({
    merchant: db.merchants.find(m => m.id === mid)!,
    items: order.items.filter(i => i.merchantId === mid),
  }))

  return (
    <div className="container container--narrow" style={{ paddingBlock: 48 }}>
      <div className="card card--pad text-center" style={{ paddingBlock: 36 }}>
        <span className="empty__ico" style={{ marginInline: 'auto', background: 'var(--pine)', color: 'var(--saffron)' }}><Icon name="check" size={26} /></span>
        <h1 className="h1 mt-16">{t('order.confirmed')}</h1>
        <p className="muted mt-8" style={{ maxWidth: 460, marginInline: 'auto' }}>{t('order.confirmedHint')}</p>
        <div className="row mt-24" style={{ justifyContent: 'center', gap: 20 }}>
          <div><span className="mono-label">{t('order.number')}</span><div className="num" style={{ fontWeight: 600, fontSize: '1.1rem' }}>{order.number}</div></div>
          <div><span className="mono-label">{t('order.status')}</span><div><StatusBadge status={order.status} /></div></div>
          <div><span className="mono-label">{t('dash.date')}</span><div className="small">{fullDate(order.createdAt, lang)}</div></div>
        </div>
      </div>

      <div className="stack mt-24" style={{ gap: 16 }}>
        {groups.map(g => (
          <div className="card card--pad" key={g.merchant.id}>
            <div className="row row--between mb-16">
              <Link to={`/vendor/${g.merchant.slug}`} className="row" style={{ gap: 10 }}>
                <span className="avatar">{g.merchant.letter}</span>
                <strong>{lang === 'ar' ? g.merchant.nameAr : g.merchant.nameEn}</strong>
              </Link>
              <span className="tiny muted">{t('product.shipping', { days: g.merchant.shippingDays })}</span>
            </div>
            {g.items.map(it => (
              <div className="ticket-line" key={it.id}>
                <span>{lang === 'ar' ? it.titleAr : it.titleEn} <span className="tiny muted">· {lang === 'ar' ? it.variantAr : it.variantEn} × {it.qty}</span></span>
                <span className="leader" />
                <span className="num">{money(it.lineTotal, lang)}</span>
              </div>
            ))}
          </div>
        ))}
        <div className="card card--pad">
          <div className="summary__row"><span className="muted">{t('cart.subtotal')}</span><span className="num">{money(order.subtotal, lang)}</span></div>
          <div className="summary__row"><span className="muted">{t('cart.shipping')}</span><span className="num">{money(order.shippingTotal, lang)}</span></div>
          <div className="summary__total"><span>{t('cart.total')}</span><strong className="num">{money(order.total, lang)}</strong></div>
          <div className="tiny muted mt-8">{lang === 'ar' ? 'بيانات التوصيل' : 'Delivery'} · {order.customerName} · {order.phone} · {order.city}، {order.address}</div>
        </div>
      </div>

      <div className="row mt-24" style={{ justifyContent: 'center', gap: 10 }}>
        <Link to="/shop" className="btn btn--primary">{t('cta.continue')}</Link>
        <Link to="/" className="btn btn--ghost">{t('brand.name')}</Link>
      </div>
    </div>
  )
}

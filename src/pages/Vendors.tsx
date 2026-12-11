import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../data/store'
import { CoverBand } from '../components/art'
import { Icon, Star } from '../components/icons'

export default function Vendors() {
  const { db, lang, t } = useApp()
  const merchants = db.merchants.filter(m => m.status === 'active')
  return (
    <div className="container section" style={{ paddingBlock: 40 }}>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('nav.vendors')}</span>
          <h1 className="h1" style={{ marginTop: 6 }}>{t('vendors.title')}</h1>
          <p>{t('vendors.sub')}</p>
        </div>
        <Link to="/sell" className="btn btn--primary">{t('nav.sell')}<Icon name="arrow" size={15} /></Link>
      </div>
      <div className="grid grid-3">
        {merchants.map(m => {
          const products = db.products.filter(p => p.merchantId === m.id && p.status === 'active')
          return (
            <Link to={`/vendor/${m.slug}`} key={m.id} className="card card--flush">
              <div style={{ height: 96, overflow: 'hidden' }}><CoverBand tone={m.tone} /></div>
              <div style={{ padding: '0 20px 20px', marginTop: -26 }}>
                <span className="avatar avatar--xl" style={{ background: '#fff' }}>{m.letter}</span>
                <h3 className="h3 mt-8">{lang === 'ar' ? m.nameAr : m.nameEn}</h3>
                <p className="small muted">{lang === 'ar' ? m.taglineAr : m.taglineEn}</p>
                <div className="row tiny muted mt-8" style={{ gap: 12, flexWrap: 'wrap' }}>
                  <span className="rating"><Star size={11} />{m.rating.toFixed(1)} ({m.ratingCount})</span>
                  <span>{t('vendors.products', { n: products.length })}</span>
                  <span>{lang === 'ar' ? m.cityAr : m.cityEn}</span>
                </div>
                <div className="divider" />
                <div className="row row--between">
                  <span className="tiny muted">{lang === 'ar' ? `شحن ${m.shippingDays}` : `Ships ${m.shippingDays}`}</span>
                  <span className="small" style={{ color: 'var(--pine)', fontWeight: 600 }}>{t('cta.viewStore')}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

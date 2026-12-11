import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../data/store'
import { platformStats } from '../../data/select'
import { money } from '../../lib/format'
import { StatusBadge } from '../../components/ui'

export default function AdminMerchants() {
  const { db, lang, t, setMerchantStatus, setCommission } = useApp()
  const stats = platformStats(db)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('admin.merchants')}</span>
          <h1>{t('admin.merchants')}</h1>
          <p>{lang === 'ar' ? `${db.merchants.length} دكان على المنصة، ${stats.activeMerchants} نشط.` : `${db.merchants.length} shops on the platform, ${stats.activeMerchants} active.`}</p>
        </div>
      </div>

      <div className="card card--flush">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t('admin.merchantCol')}</th><th>{lang === 'ar' ? 'المدينة' : 'City'}</th><th>{t('dash.products')}</th><th>{t('dash.sales')}</th><th>{t('admin.rate')}</th><th>{t('admin.storeStatus')}</th><th /></tr></thead>
            <tbody>
              {db.merchants.map(m => {
                const row = stats.perMerchant.find(x => x.merchant.id === m.id)
                const products = db.products.filter(p => p.merchantId === m.id).length
                return (
                  <tr key={m.id}>
                    <td>
                      <div className="row" style={{ gap: 10 }}>
                        <span className="avatar">{m.letter}</span>
                        <div>
                          <div className="cell-title">{lang === 'ar' ? m.nameAr : m.nameEn}</div>
                          <div className="cell-sub"><Link to={`/vendor/${m.slug}`} className="link">/vendor/{m.slug}</Link></div>
                        </div>
                      </div>
                    </td>
                    <td className="small">{lang === 'ar' ? m.cityAr : m.cityEn}</td>
                    <td className="num">{products}</td>
                    <td className="num">{money(row?.revenue ?? 0, lang)}</td>
                    <td>
                      <div className="row" style={{ gap: 4 }}>
                        <input className="input" style={{ width: 68, padding: '6px 8px' }} value={m.commissionRate}
                          onChange={e => setCommission(m.id, Math.min(30, Number(e.target.value.replace(/\D/g, '')) || 0))} />
                        <span className="tiny muted">%</span>
                      </div>
                    </td>
                    <td><StatusBadge status={m.status} /></td>
                    <td>
                      <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                        {m.status !== 'active' && <button className="btn btn--primary btn--sm" onClick={() => setMerchantStatus(m.id, 'active')}>{m.status === 'pending' ? t('admin.approve') : t('admin.activate')}</button>}
                        {m.status === 'active' && <button className="btn btn--danger btn--sm" onClick={() => setMerchantStatus(m.id, 'suspended')}>{t('admin.suspend')}</button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="notice mt-24">{lang === 'ar'
        ? 'نسبة العمولة بتتطبق على الطلبات الجديدة بس؛ الطلبات القديمة محفوظة بنسبتها وقت الطلب.'
        : 'A new commission rate applies to new orders; existing orders keep the rate they were placed at.'}</div>
    </>
  )
}

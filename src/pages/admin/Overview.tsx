import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../data/store'
import { platformStats } from '../../data/select'
import { money, shortDate } from '../../lib/format'
import { AreaChart, BarList, Stat, StatusBadge } from '../../components/ui'
import { Icon } from '../../components/icons'

export default function AdminOverview() {
  const { db, lang, t, setMerchantStatus } = useApp()
  const stats = platformStats(db)
  const recent = db.orders.slice(0, 7)
  const maxRev = Math.max(...stats.perMerchant.map(m => m.revenue), 1)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('nav.admin')}</span>
          <h1>{t('admin.overview')}</h1>
          <p>{lang === 'ar' ? 'كل المتاجر والطلبات والعمولات في شاشة واحدة.' : 'Every shop, order and commission in one screen.'}</p>
        </div>
        <span className="chip"><Icon name="shield" size={14} />{lang === 'ar' ? 'صلاحية إدارة' : 'Admin access'}</span>
      </div>

      <div className="grid grid-4 mb-24">
        <Stat icon="chart" label={t('admin.gmv')} value={money(stats.gmv, lang)} />
        <Stat icon="wallet" label={t('admin.commission')} value={money(stats.commission, lang)} />
        <Stat icon="store" label={t('admin.merchantsCount')} value={stats.activeMerchants} />
        <Stat icon="bag" label={t('admin.ordersCount')} value={stats.ordersCount} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 20 }}>
          <div className="card">
            <div className="card-head"><h3>{t('admin.gmv')} · {t('dash.last14')}</h3><span className="mono-label">{money(stats.gmv, lang)}</span></div>
            <div className="card-body"><AreaChart data={stats.chart} format={n => money(n, lang)} /></div>
          </div>

          <div className="card card--flush">
            <div className="card-head"><h3>{t('admin.recentActivity')}</h3><Link to="/admin/orders" className="btn btn--quiet btn--sm">{t('cta.viewAll')}</Link></div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>{t('order.number')}</th><th>{t('dash.customer')}</th><th>{t('dash.date')}</th><th>{t('admin.merchantCol')}</th><th>{t('order.status')}</th><th>{t('dash.total')}</th></tr></thead>
                <tbody>
                  {recent.map(o => {
                    const merchants = Array.from(new Set(o.items.map(i => i.merchantId)))
                    return (
                      <tr key={o.id}>
                        <td className="num">{o.number}</td>
                        <td>{o.customerName}</td>
                        <td className="small muted">{shortDate(o.createdAt, lang)}</td>
                        <td className="small">{merchants.map(mid => { const m = db.merchants.find(x => x.id === mid)!; return lang === 'ar' ? m.nameAr : m.nameEn }).join(' · ')}</td>
                        <td><StatusBadge status={o.status} /></td>
                        <td className="num">{money(o.total, lang)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="stack" style={{ gap: 20 }}>
          <div className="card card--pad">
            <div className="row row--between mb-16">
              <h3 className="h4">{t('admin.pendingMerchants')}</h3>
              <span className="badge badge--saffron">{stats.pending.length}</span>
            </div>
            {stats.pending.length === 0 && <p className="small muted">{lang === 'ar' ? 'مفيش طلبات جديدة.' : 'No new applications.'}</p>}
            <div className="stack" style={{ gap: 12 }}>
              {stats.pending.map(m => (
                <div key={m.id} className="card card--tight" style={{ background: '#fbfcfa' }}>
                  <div className="row" style={{ gap: 10 }}>
                    <span className="avatar">{m.letter}</span>
                    <div className="grow">
                      <div className="small" style={{ fontWeight: 600 }}>{lang === 'ar' ? m.nameAr : m.nameEn}</div>
                      <div className="tiny muted">{lang === 'ar' ? m.cityAr : m.cityEn} · {m.joinedAt}</div>
                    </div>
                  </div>
                  <p className="tiny muted mt-8">{lang === 'ar' ? m.aboutAr : m.aboutEn}</p>
                  <div className="row mt-8" style={{ gap: 6 }}>
                    <button className="btn btn--primary btn--sm" onClick={() => setMerchantStatus(m.id, 'active')}>{t('admin.approve')}</button>
                    <button className="btn btn--ghost btn--sm" onClick={() => setMerchantStatus(m.id, 'suspended')}>{lang === 'ar' ? 'رفض' : 'Reject'}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card card--pad">
            <h3 className="h4 mb-16">{t('admin.topMerchants')}</h3>
            <BarList rows={stats.perMerchant.map(m => ({
              label: lang === 'ar' ? m.merchant.nameAr : m.merchant.nameEn,
              value: money(m.revenue, lang),
              pct: (m.revenue / maxRev) * 100,
              alt: m.merchant.status !== 'active',
            }))} />
          </div>
        </div>
      </div>
    </>
  )
}

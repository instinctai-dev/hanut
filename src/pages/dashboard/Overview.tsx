import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../data/store'
import { merchantOrders, merchantStats } from '../../data/select'
import { money, shortDate } from '../../lib/format'
import { AreaChart, BarList, Stat, StatusBadge } from '../../components/ui'
import { Icon } from '../../components/icons'

export default function Overview() {
  const { db, lang, t, merchant } = useApp()
  const stats = merchantStats(db, merchant!.id)
  const orders = merchantOrders(db, merchant!.id).slice(0, 6)
  const maxRev = Math.max(...stats.topProducts.map(p => p.revenue), 1)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dash.overview')}</span>
          <h1>{lang === 'ar' ? `أهلًا، ${merchant!.nameAr}` : `Welcome, ${merchant!.nameEn}`}</h1>
          <p>{lang === 'ar' ? 'ده اللي حصل في دكانك خلال آخر ٣٠ يوم.' : 'What happened in your shop over the last 30 days.'}</p>
        </div>
        <div className="row">
          <Link to={`/vendor/${merchant!.slug}`} className="btn btn--ghost btn--sm"><Icon name="store" size={15} />{t('dash.storefront')}</Link>
          <Link to="/dashboard/products" className="btn btn--primary btn--sm"><Icon name="plus" size={15} />{t('dash.addProduct')}</Link>
        </div>
      </div>

      <div className="grid grid-4 mb-24">
        <Stat icon="chart" label={t('dash.sales')} value={money(stats.sales, lang)} delta={lang === 'ar' ? '١٢٪ عن الشهر اللي فات' : '12% vs last month'} />
        <Stat icon="bag" label={t('dash.ordersCount')} value={stats.ordersCount} />
        <Stat icon="wallet" label={t('dash.avgOrder')} value={money(stats.avg, lang)} />
        <Stat icon="shield" label={t('dash.commission')} value={money(stats.commission, lang)} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 20 }}>
          <div className="card">
            <div className="card-head">
              <h3>{t('dash.sales')} · {t('dash.last14')}</h3>
              <span className="mono-label">{money(stats.sales, lang)}</span>
            </div>
            <div className="card-body">
              <AreaChart data={stats.chart} format={n => money(n, lang)} />
            </div>
          </div>

          <div className="card card--flush">
            <div className="card-head">
              <h3>{t('dash.recentOrders')}</h3>
              <Link to="/dashboard/orders" className="btn btn--quiet btn--sm">{t('cta.viewAll')}</Link>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>{t('order.number')}</th><th>{t('dash.customer')}</th><th>{t('dash.date')}</th><th>{t('order.status')}</th><th>{t('dash.total')}</th></tr></thead>
                <tbody>
                  {orders.map(o => {
                    const mine = o.items.filter(i => i.merchantId === merchant!.id)
                    const sum = mine.reduce((s, i) => s + i.lineTotal, 0)
                    return (
                      <tr key={o.id}>
                        <td className="num">{o.number}</td>
                        <td>{o.customerName}<div className="cell-sub">{o.city}</div></td>
                        <td className="small muted">{shortDate(o.createdAt, lang)}</td>
                        <td><StatusBadge status={o.status} /></td>
                        <td className="num">{money(sum, lang)}</td>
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
              <h3 className="h4">{t('dash.lowStock')}</h3>
              <Link to="/dashboard/products" className="btn btn--quiet btn--sm">{t('dash.products')}</Link>
            </div>
            {stats.lowStock.length === 0 && <p className="small muted">{lang === 'ar' ? 'كل حاجة متوفرة.' : 'Everything is stocked.'}</p>}
            <div className="stack" style={{ gap: 10 }}>
              {stats.lowStock.map(({ variant, product }) => (
                <div className="row row--between" key={variant.id} style={{ gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lang === 'ar' ? product.titleAr : product.titleEn}</div>
                    <div className="tiny muted">{lang === 'ar' ? variant.labelAr : variant.labelEn}</div>
                  </div>
                  <span className={`badge ${variant.stock === 0 ? 'badge--red' : 'badge--saffron'}`}>{variant.stock}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card--pad">
            <h3 className="h4 mb-16">{t('dash.topProducts')}</h3>
            <BarList rows={stats.topProducts.map(p => ({
              label: p.title, value: money(p.revenue, lang), pct: (p.revenue / maxRev) * 100,
            }))} />
          </div>

          <div className="card card--pad" style={{ background: 'var(--pine)', color: '#e0eee7', border: 0 }}>
            <div className="tiny" style={{ color: '#a9c6b9' }}>{t('dash.available')}</div>
            <div className="num" style={{ fontSize: '1.7rem', color: '#fff' }}>{money(stats.available, lang)}</div>
            <div className="tiny mt-8" style={{ color: '#a9c6b9' }}>{t('dash.inEscrow')}: {money(stats.inEscrow, lang)}</div>
            <Link to="/dashboard/payouts" className="btn btn--accent btn--sm mt-16">{t('dash.payouts')}</Link>
          </div>
        </div>
      </div>
    </>
  )
}

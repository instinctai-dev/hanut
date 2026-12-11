import React from 'react'
import { useApp } from '../../data/store'
import { merchantStats } from '../../data/select'
import { fullDate, money } from '../../lib/format'
import { Icon } from '../../components/icons'
import { Stat, StatusBadge } from '../../components/ui'

export default function Payouts() {
  const { db, lang, t, merchant, requestPayout, markPayoutPaid } = useApp()
  const stats = merchantStats(db, merchant!.id)
  const payouts = db.payouts.filter(p => p.merchantId === merchant!.id)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dash.payouts')}</span>
          <h1>{t('dash.payouts')}</h1>
          <p>{t('dash.payoutNote')}</p>
        </div>
        <button className="btn btn--primary" disabled={stats.available <= 0} onClick={() => requestPayout(merchant!.id)}>
          <Icon name="wallet" size={16} />{t('dash.requestPayout')}
        </button>
      </div>

      <div className="grid grid-3 mb-24">
        <Stat icon="wallet" label={t('dash.available')} value={money(stats.available, lang)} />
        <Stat icon="clock" label={t('dash.inEscrow')} value={money(stats.inEscrow, lang)} />
        <Stat icon="shield" label={`${t('dash.commission')} (${merchant!.commissionRate}%)`} value={money(stats.commission, lang)} />
      </div>

      <div className="card card--flush">
        <div className="card-head"><h3>{t('dash.payoutHistory')}</h3><span className="mono-label">{payouts.length}</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t('dash.period')}</th><th>{t('dash.gross')}</th><th>{t('dash.commission')}</th><th>{t('dash.net')}</th><th>{t('order.status')}</th><th>{t('dash.date')}</th><th /></tr></thead>
            <tbody>
              {payouts.map(p => (
                <tr key={p.id}>
                  <td>{lang === 'ar' ? p.periodAr : p.periodEn}</td>
                  <td className="num">{money(p.gross, lang)}</td>
                  <td className="num muted">{money(p.commission, lang)}</td>
                  <td className="num" style={{ fontWeight: 600 }}>{money(p.net, lang)}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td className="small muted">{p.paidAt ? fullDate(p.paidAt, lang) : '—'}</td>
                  <td>{p.status === 'processing' && <button className="btn btn--quiet btn--sm" onClick={() => markPayoutPaid(p.id)}>{t('admin.markPaid')}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="notice mt-24">
        <Icon name="shield" size={16} />
        <span>{lang === 'ar'
          ? 'المستحق بيتحسب من الطلبات اللي اتسلمت بس. الطلبات اللي في الطريق بتظهر كـ "في انتظار التسليم".'
          : 'Available balance counts delivered orders only; orders still in transit show as awaiting delivery.'}</span>
      </div>
    </>
  )
}

import React from 'react'
import { useApp } from '../../data/store'
import { platformStats } from '../../data/select'
import { fullDate, money } from '../../lib/format'
import { Stat, StatusBadge } from '../../components/ui'
import { Icon } from '../../components/icons'

export default function AdminPayouts() {
  const { db, lang, t, markPayoutPaid } = useApp()
  const stats = platformStats(db)
  const payouts = [...db.payouts].sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1))
  const pending = payouts.filter(p => p.status === 'processing')
  const paidTotal = payouts.filter(p => p.status === 'paid').reduce((s, p) => s + p.net, 0)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('admin.payouts')}</span>
          <h1>{t('admin.payouts')}</h1>
          <p>{lang === 'ar' ? 'عمولة المنصة من كل دكان، والتحويلات اللي مستنية.' : 'Platform commission per shop, and payouts waiting to clear.'}</p>
        </div>
      </div>

      <div className="grid grid-4 mb-24">
        <Stat icon="wallet" label={t('admin.commission')} value={money(stats.commission, lang)} />
        <Stat icon="clock" label={lang === 'ar' ? 'تحويلات معلقة' : 'Pending payouts'} value={pending.length} />
        <Stat icon="check" label={lang === 'ar' ? 'إجمالي المحوّل للتجار' : 'Paid to merchants'} value={money(paidTotal, lang)} />
        <Stat icon="store" label={lang === 'ar' ? 'متوسط العمولة' : 'Average rate'} value={`${Math.round(db.merchants.reduce((s, m) => s + m.commissionRate, 0) / db.merchants.length)}%`} />
      </div>

      <div className="card card--flush mb-24">
        <div className="card-head"><h3>{lang === 'ar' ? 'العمولة حسب الدكان' : 'Commission by shop'}</h3></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t('admin.merchantCol')}</th><th>{t('admin.rate')}</th><th>{t('dash.gross')}</th><th>{t('dash.commission')}</th><th>{t('dash.net')}</th><th>{t('dash.ordersCount')}</th></tr></thead>
            <tbody>
              {stats.perMerchant.map(row => (
                <tr key={row.merchant.id}>
                  <td><div className="row" style={{ gap: 8 }}><span className="avatar">{row.merchant.letter}</span>{lang === 'ar' ? row.merchant.nameAr : row.merchant.nameEn}</div></td>
                  <td className="num">{row.merchant.commissionRate}%</td>
                  <td className="num">{money(row.revenue, lang)}</td>
                  <td className="num">{money(row.commission, lang)}</td>
                  <td className="num">{money(row.revenue - row.commission, lang)}</td>
                  <td className="num">{row.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card card--flush">
        <div className="card-head"><h3>{t('dash.payoutHistory')}</h3><span className="mono-label">{payouts.length}</span></div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>{t('admin.merchantCol')}</th><th>{t('dash.period')}</th><th>{t('dash.gross')}</th><th>{t('dash.commission')}</th><th>{t('dash.net')}</th><th>{t('order.status')}</th><th>{t('dash.date')}</th><th /></tr></thead>
            <tbody>
              {payouts.map(p => {
                const m = db.merchants.find(x => x.id === p.merchantId)!
                return (
                  <tr key={p.id}>
                    <td>{lang === 'ar' ? m.nameAr : m.nameEn}</td>
                    <td className="small">{lang === 'ar' ? p.periodAr : p.periodEn}</td>
                    <td className="num">{money(p.gross, lang)}</td>
                    <td className="num muted">{money(p.commission, lang)}</td>
                    <td className="num" style={{ fontWeight: 600 }}>{money(p.net, lang)}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td className="small muted">{p.paidAt ? fullDate(p.paidAt, lang) : '—'}</td>
                    <td>{p.status === 'processing' && <button className="btn btn--primary btn--sm" onClick={() => markPayoutPaid(p.id)}>{t('admin.markPaid')}</button>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="notice mt-24"><Icon name="shield" size={16} />{lang === 'ar'
        ? 'تحويلات هنا بتغيّر حالة السجل بس — ربط بوابة تحويل حقيقية محتاج مفاتيح ومصادقة من صاحب الحساب.'
        : 'Marking paid updates the ledger only; a real transfer rail needs keys and the account owner’s authorisation.'}</div>
    </>
  )
}

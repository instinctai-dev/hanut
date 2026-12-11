import React, { useState } from 'react'
import { useApp } from '../../data/store'
import { fullDate, money } from '../../lib/format'
import { Empty, StatusBadge } from '../../components/ui'
import type { OrderStatus } from '../../data/types'

export default function AdminOrders() {
  const { db, lang, t } = useApp()
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const list = filter === 'all' ? db.orders : db.orders.filter(o => o.status === filter)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('admin.orders')}</span>
          <h1>{t('admin.orders')}</h1>
          <p>{t('admin.allOrders')}</p>
        </div>
        <select className="select" style={{ width: 180 }} value={filter} onChange={e => setFilter(e.target.value as OrderStatus | 'all')}>
          <option value="all">{t('common.all')}</option>
          {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(s => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select>
      </div>

      <div className="card card--flush">
        {list.length === 0 ? <Empty title={t('dash.noOrders')} /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('order.number')}</th><th>{t('dash.customer')}</th><th>{t('dash.date')}</th><th>{t('admin.merchantCol')}</th><th>{t('order.items')}</th><th>{t('dash.total')}</th><th>{t('dash.commission')}</th><th>{t('order.status')}</th></tr></thead>
              <tbody>
                {list.map(o => {
                  const mids = Array.from(new Set(o.items.map(i => i.merchantId)))
                  return (
                    <tr key={o.id}>
                      <td className="num">{o.number}</td>
                      <td>{o.customerName}<div className="cell-sub">{o.city}</div></td>
                      <td className="small muted nowrap">{fullDate(o.createdAt, lang)}</td>
                      <td className="small">{mids.map(mid => { const m = db.merchants.find(x => x.id === mid)!; return lang === 'ar' ? m.nameAr : m.nameEn }).join(' · ')}</td>
                      <td className="num">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                      <td className="num">{money(o.total, lang)}</td>
                      <td className="num muted">{money(o.items.reduce((s, i) => s + i.commissionAmount, 0), lang)}</td>
                      <td><StatusBadge status={o.status} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

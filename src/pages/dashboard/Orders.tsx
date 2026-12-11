import React, { useMemo, useState } from 'react'
import { useApp } from '../../data/store'
import { merchantOrders } from '../../data/select'
import { fullDate, money } from '../../lib/format'
import { Icon } from '../../components/icons'
import { Empty, Modal, StatusBadge } from '../../components/ui'
import type { Order, OrderStatus } from '../../data/types'

const statuses: Array<OrderStatus | 'all'> = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function Orders() {
  const { db, lang, t, merchant, setOrderStatus } = useApp()
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const [open, setOpen] = useState<Order | null>(null)

  const orders = useMemo(() => merchantOrders(db, merchant!.id), [db, merchant])
  const list = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  const mine = (o: Order) => o.items.filter(i => i.merchantId === merchant!.id)
  const sumOf = (o: Order) => mine(o).reduce((s, i) => s + i.lineTotal, 0)

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dash.orders')}</span>
          <h1>{t('dash.orders')}</h1>
          <p>{lang === 'ar' ? `${orders.length} طلب وصل دكانك` : `${orders.length} orders reached your shop`}</p>
        </div>
      </div>

      <div className="tabs">
        {statuses.map(s => (
          <button key={s} className={filter === s ? 'on' : ''} onClick={() => setFilter(s)}>
            {s === 'all' ? t('common.all') : t(`status.${s}`)}
            <span className="muted tiny"> {s === 'all' ? orders.length : orders.filter(o => o.status === s).length}</span>
          </button>
        ))}
      </div>

      <div className="card card--flush">
        {list.length === 0 ? <Empty title={t('dash.noOrders')} /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('order.number')}</th><th>{t('dash.customer')}</th><th>{t('dash.date')}</th><th>{t('dash.items')}</th><th>{t('order.status')}</th><th>{t('dash.total')}</th><th>{t('dash.commission')}</th><th /></tr></thead>
              <tbody>
                {list.map(o => (
                  <tr key={o.id}>
                    <td className="num">{o.number}</td>
                    <td>{o.customerName}<div className="cell-sub">{o.city}</div></td>
                    <td className="small muted nowrap">{fullDate(o.createdAt, lang)}</td>
                    <td className="num">{mine(o).reduce((s, i) => s + i.qty, 0)}</td>
                    <td><StatusBadge status={o.status} /></td>
                    <td className="num">{money(sumOf(o), lang)}</td>
                    <td className="num muted">{money(mine(o).reduce((s, i) => s + i.commissionAmount, 0), lang)}</td>
                    <td><button className="btn btn--quiet btn--sm" onClick={() => setOpen(o)}>{t('dash.orderDetail')}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <Modal title={`${t('dash.orderDetail')} · ${open.number}`} onClose={() => setOpen(null)}
          footer={<>
            <button className="btn btn--ghost" onClick={() => setOpen(null)}>{t('common.close')}</button>
            {open.status === 'pending' && <button className="btn btn--primary" onClick={() => { setOrderStatus(open.id, 'confirmed'); setOpen({ ...open, status: 'confirmed' }) }}>{t('dash.markConfirmed')}</button>}
            {open.status === 'confirmed' && <button className="btn btn--primary" onClick={() => { setOrderStatus(open.id, 'shipped'); setOpen({ ...open, status: 'shipped' }) }}>{t('dash.markShipped')}</button>}
            {open.status === 'shipped' && <button className="btn btn--primary" onClick={() => { setOrderStatus(open.id, 'delivered'); setOpen({ ...open, status: 'delivered' }) }}>{t('dash.markDelivered')}</button>}
          </>}>
          <div className="row row--between">
            <div>
              <div className="small muted">{t('dash.customer')}</div>
              <div style={{ fontWeight: 600 }}>{open.customerName}</div>
              <div className="tiny muted">{open.phone} · {open.city} · {open.address}</div>
            </div>
            <div className="text-center"><div className="small muted">{t('order.status')}</div><StatusBadge status={open.status} /></div>
            <div className="text-center"><div className="small muted">{t('dash.date')}</div><div className="small num">{fullDate(open.createdAt, lang)}</div></div>
          </div>
          <div className="hr" />
          <div>
            {mine(open).map(it => (
              <div className="ticket-line" key={it.id}>
                <span>{lang === 'ar' ? it.titleAr : it.titleEn} <span className="tiny muted">· {lang === 'ar' ? it.variantAr : it.variantEn} × {it.qty}</span></span>
                <span className="leader" />
                <span className="num">{money(it.lineTotal, lang)}</span>
              </div>
            ))}
          </div>
          <div className="hr" />
          <div className="summary__row"><span className="muted small">{t('dash.gross')}</span><span className="num">{money(sumOf(open), lang)}</span></div>
          <div className="summary__row"><span className="muted small">{t('dash.commission')} ({mine(open)[0]?.commissionRate}%)</span><span className="num">{money(mine(open).reduce((s, i) => s + i.commissionAmount, 0), lang)}</span></div>
          <div className="summary__total"><span>{t('dash.net')}</span><strong className="num">{money(sumOf(open) - mine(open).reduce((s, i) => s + i.commissionAmount, 0), lang)}</strong></div>
          {open.notes && <div className="notice mt-16"><Icon name="edit" size={15} />{open.notes}</div>}
          {open.status !== 'cancelled' && open.status !== 'delivered' && (
            <button className="btn btn--danger btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => { setOrderStatus(open.id, 'cancelled'); setOpen({ ...open, status: 'cancelled' }) }}>{t('dash.cancelOrder')}</button>
          )}
        </Modal>
      )}
    </>
  )
}

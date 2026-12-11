import React, { useMemo, useState } from 'react'
import { useApp } from '../../data/store'
import { money } from '../../lib/format'
import { Art } from '../../components/art'
import { Icon } from '../../components/icons'
import { Empty } from '../../components/ui'
import { ProductEditor } from './ProductEditor'
import type { Product } from '../../data/types'

export default function Products() {
  const { db, lang, t, merchant, deleteProduct } = useApp()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<Product | null | undefined>(undefined)

  const products = useMemo(() => {
    const own = db.products.filter(p => p.merchantId === merchant!.id)
    const needle = q.trim().toLowerCase()
    return needle ? own.filter(p => `${p.titleAr} ${p.titleEn} ${p.slug}`.toLowerCase().includes(needle)) : own
  }, [db.products, merchant, q])

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dash.products')}</span>
          <h1>{t('dash.products')}</h1>
          <p>{lang === 'ar' ? `${products.length} منتج في دكانك` : `${products.length} products in your shop`}</p>
        </div>
        <button className="btn btn--primary" onClick={() => setEditing(null)}><Icon name="plus" size={16} />{t('dash.addProduct')}</button>
      </div>

      <div className="card card--flush">
        <div className="card-head">
          <div className="searchbar" style={{ width: 280 }}>
            <Icon name="search" size={15} />
            <input className="input" placeholder={t('dash.searchProducts')} value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <span className="mono-label">{products.length} / {db.products.filter(p => p.merchantId === merchant!.id).length}</span>
        </div>
        {products.length === 0 ? (
          <Empty title={t('dash.noProducts')} action={<button className="btn btn--primary btn--sm mt-8" onClick={() => setEditing(null)}>{t('dash.addProduct')}</button>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('dash.productTitle')}</th><th>{t('dash.category')}</th><th>{t('dash.price')}</th><th>{t('dash.stock')}</th><th>{t('order.status')}</th><th /></tr></thead>
              <tbody>
                {products.map(p => {
                  const vs = db.variants.filter(v => v.productId === p.id)
                  const stock = vs.reduce((s, v) => s + v.stock, 0)
                  const cat = db.categories.find(c => c.id === p.categoryId)
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="row" style={{ gap: 10 }}>
                          <div style={{ width: 44, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--line)' }}><Art motif={p.motif} tone={p.tone} /></div>
                          <div>
                            <div className="cell-title">{lang === 'ar' ? p.titleAr : p.titleEn}</div>
                            <div className="cell-sub num">{vs.length} {lang === 'ar' ? 'اختيار' : 'variants'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="small">{cat ? (lang === 'ar' ? cat.nameAr : cat.nameEn) : '—'}</td>
                      <td className="num">{money(p.price, lang)}</td>
                      <td><span className={`badge ${stock === 0 ? 'badge--red' : stock <= 5 ? 'badge--saffron' : 'badge--muted'}`}>{stock}</span></td>
                      <td><span className={`badge ${p.status === 'active' ? 'badge--pine' : 'badge--muted'}`}>{p.status === 'active' ? t('status.active') : t('status.draft')}</span></td>
                      <td>
                        <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                          <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setEditing(p)} aria-label={t('cta.edit')}><Icon name="edit" size={14} /></button>
                          <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => { if (confirm(lang === 'ar' ? 'تحذف المنتج؟' : 'Delete this product?')) deleteProduct(p.id) }} aria-label={t('cta.delete')}><Icon name="trash" size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing !== undefined && <ProductEditor product={editing} onClose={() => setEditing(undefined)} />}
    </>
  )
}
